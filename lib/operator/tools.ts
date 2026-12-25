import type OpenAI from 'openai';

import { findProject, projects } from '@/data/projects';
import type { OperatorEvent } from '@/lib/operator/events';
import { openSource } from '@/lib/operator/sources';

const pages: Record<string, { path: string; label: string }> = {
  home: { path: '/', label: 'Home' },
  about: { path: '/about', label: 'About' },
  projects: { path: '/projects', label: 'Projects' },
  github: { path: '/github', label: 'GitHub' },
  contact: { path: '/contact', label: 'Contact' },
};

const slugs = projects.map((project) => project.slug);

export const tools: OpenAI.Chat.Completions.ChatCompletionTool[] = [
  {
    type: 'function',
    function: {
      name: 'read_source',
      description:
        "Open one source and read it in full: Jian's profile, or a project's README.",
      parameters: {
        type: 'object',
        properties: {
          id: { type: 'string', enum: ['profile', ...slugs] },
        },
        required: ['id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'open_page',
      description:
        'Take the visitor to a page of this site, or straight to one project.',
      parameters: {
        type: 'object',
        properties: {
          page: { type: 'string', enum: Object.keys(pages) },
          project: {
            type: 'string',
            enum: slugs,
            description: 'Only with page "projects": the project to show.',
          },
        },
        required: ['page'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'draft_message',
      description:
        'Show the visitor an editable draft of a message to Jian. This does not send it.',
      parameters: {
        type: 'object',
        properties: {
          subject: { type: 'string' },
          body: {
            type: 'string',
            description:
              'The message, from the visitor to Jian. Only what the visitor told you, with no sign-off or contact details.',
          },
        },
        required: ['subject', 'body'],
      },
    },
  },
];

const asText = (value: unknown, max: number) =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

/** Runs one tool call. The returned string goes back to the model. */
export async function runTool(
  name: string,
  rawArguments: string,
  emit: (event: OperatorEvent) => void
): Promise<string> {
  let args: Record<string, unknown>;
  try {
    args = JSON.parse(rawArguments || '{}');
  } catch {
    return 'Error: the arguments were not valid JSON. Try again.';
  }

  if (name === 'read_source') {
    try {
      const source = await openSource(asText(args.id, 60));
      if (!source) return `Error: unknown source. Use profile or: ${slugs.join(', ')}.`;
      emit({ type: 'source', title: source.title, url: source.url });
      return source.text;
    } catch (error) {
      console.error('Operator could not open a source:', error);
      return 'Error: that source could not be opened right now. Tell the visitor.';
    }
  }

  if (name === 'open_page') {
    const project = findProject(asText(args.project, 60));
    const page = project ? pages.projects : pages[asText(args.page, 20)];
    if (!page) return `Error: unknown page. Use: ${Object.keys(pages).join(', ')}.`;
    const label = project ? project.title : page.label;
    emit({
      type: 'navigate',
      path: project ? `${page.path}#${project.slug}` : page.path,
      label,
    });
    return `The visitor is now looking at ${label}.`;
  }

  if (name === 'draft_message') {
    const subject = asText(args.subject, 150);
    // The visitor's name goes under the draft, so a sign-off here would double up.
    const body = asText(args.body, 2000).replace(
      /\s*\n(best|kind regards|best regards|regards|sincerely|thanks)[,.]?\s*$/i,
      ''
    );
    if (!subject || !body) return 'Error: subject and body are both required.';
    emit({ type: 'draft', subject, body });
    return 'The draft is on screen for the visitor to edit. It has not been sent. Do not repeat it.';
  }

  return `Error: there is no tool called ${name}.`;
}
