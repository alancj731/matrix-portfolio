import OpenAI from 'openai';

import type { ChatTurn, OperatorEvent } from '@/lib/operator/events';
import { systemPrompt } from '@/lib/operator/prompt';
import { runTool, tools } from '@/lib/operator/tools';

const baseURL =
  process.env.OPERATOR_BASE_URL ?? 'https://integrate.api.nvidia.com/v1';
const model =
  process.env.OPERATOR_MODEL ?? 'nvidia/nemotron-3.5-lightning-30b-a3b';

const MAX_STEPS = 6;

export const isOnline = () => Boolean(process.env.NVIDIA_API_KEY);

type Message = OpenAI.Chat.Completions.ChatCompletionMessageParam;
type ToolCall = OpenAI.Chat.Completions.ChatCompletionMessageFunctionToolCall;

/** Answers one question, calling tools until the model stops asking for them. */
export async function runOperator(
  turns: ChatTurn[],
  emit: (event: OperatorEvent) => void,
  signal: AbortSignal
): Promise<void> {
  const client = new OpenAI({
    apiKey: process.env.NVIDIA_API_KEY,
    baseURL,
    maxRetries: 3,
    timeout: 45_000,
  });
  const messages: Message[] = [
    { role: 'system', content: systemPrompt },
    ...turns,
  ];
  let hasSpoken = false;

  for (let step = 0; step < MAX_STEPS; step++) {
    const isLastStep = step === MAX_STEPS - 1;
    const stream = await client.chat.completions.create(
      {
        model,
        messages,
        tools,
        tool_choice: isLastStep ? 'none' : 'auto',
        temperature: 0.2,
        max_tokens: 1200,
        stream: true,
        // NVIDIA extension: skip the visible reasoning pass so replies start sooner.
        chat_template_kwargs: { enable_thinking: false },
      } as OpenAI.Chat.Completions.ChatCompletionCreateParamsStreaming,
      { signal }
    );

    let text = '';
    const calls: ToolCall[] = [];
    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta;
      if (!delta) continue;
      if (delta.content) {
        if (!text && hasSpoken) emit({ type: 'text', delta: '\n\n' });
        text += delta.content;
        hasSpoken = true;
        emit({ type: 'text', delta: delta.content });
      }
      for (const part of delta.tool_calls ?? []) {
        const call = (calls[part.index] ??= {
          id: part.id ?? `call_${step}_${part.index}`,
          type: 'function',
          function: { name: '', arguments: '' },
        });
        if (part.function?.name) call.function.name += part.function.name;
        if (part.function?.arguments) {
          call.function.arguments += part.function.arguments;
        }
      }
    }

    const toolCalls = calls.filter(Boolean);
    if (toolCalls.length === 0) {
      if (!hasSpoken) emit({ type: 'error', reason: 'failed' });
      return;
    }

    messages.push({
      role: 'assistant',
      content: text || null,
      tool_calls: toolCalls,
    });
    const results = await Promise.all(
      toolCalls.map((call) =>
        runTool(call.function.name, call.function.arguments, emit)
      )
    );
    toolCalls.forEach((call, index) => {
      messages.push({
        role: 'tool',
        tool_call_id: call.id,
        content: results[index],
      });
    });
  }
}
