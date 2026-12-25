# Jian Chen's portfolio

A Matrix-inspired portfolio with an AI agent, the Operator, that answers questions about Jian's work, moves visitors around the site and drafts messages. Live at [me.winnipegdatafan.com](https://me.winnipegdatafan.com).

Built with Next.js (pages router), React and TypeScript. See [GLOSSARY.md](GLOSSARY.md) for the names used in the code.

## Run it

```bash
npm install
npm run dev
```

The site works without any keys: the Operator shows as offline, and the contact form asks visitors to email instead. To turn both on, create `.env.local`:

```bash
NVIDIA_API_KEY=your-key   # from https://build.nvidia.com
RESEND_API_KEY=your-key   # from https://resend.com
NEXT_PUBLIC_GITHUB_USERNAME=your-username
```

Git ignores `.env` and `.env.local`, so set the same variables with your hosting provider.

| Variable | Purpose |
| --- | --- |
| `NVIDIA_API_KEY` | Turns the Operator on |
| `OPERATOR_MODEL` | Optional. Defaults to `nvidia/nemotron-3.5-lightning-30b-a3b` |
| `OPERATOR_BASE_URL` | Optional. Any OpenAI-compatible API; its key still goes in `NVIDIA_API_KEY` |
| `RESEND_API_KEY` | Lets the contact form send messages |
| `CONTACT_TO_EMAIL` | Optional. Where messages go. Defaults to the email in `data/profile.ts` |
| `CONTACT_FROM_EMAIL` | Optional. Defaults to `onboarding@resend.dev`, which can only send to the email address on the Resend account |
| `NEXT_PUBLIC_GITHUB_USERNAME` | The account shown on the GitHub page |
| `GITHUB_TOKEN` | Optional. Raises the GitHub API limit when the GitHub page is built |

## Change the content

- `data/profile.ts`: work history, skills, education and contact details. The About page and the Operator both read it.
- `data/projects.ts`: the project list. The Operator reads each project's README from GitHub, so keep those current.
- `lib/operator/prompt.ts`: how the Operator behaves. It includes rules about job titles and dates that need updating when the work history changes.

## How the Operator works

`pages/api/operator.ts` runs a tool-calling loop and streams events to the browser. The model can open a source, open a page, or show a draft message. There is no vector database: the sources are short enough to read whole.

The per-visitor question limit is kept in each server instance's memory, so it slows down one noisy visitor but is not a hard cap.

## Credits

Started from [itsnitinr/vscode-portfolio](https://github.com/itsnitinr/vscode-portfolio). The layout has since been replaced.
