# MCP server

`hemadoc mcp` lets an agent in an app without a shell search and read the docs of a repository on your machine. It is an [MCP](https://modelcontextprotocol.io/) server over standard input and output, with two tools. It opens no socket, writes no file and builds no site. It needs hemadoc 0.17.0 or newer.

## When to use it

Use it when the app can't run commands or read files and the site is large, hundreds of pages. Otherwise there is something better:

- **The agent has a shell**: use the [skill](agents.md), or let it search the files.
- **The site is small**: give the agent `llms.txt` and the [Markdown of the pages](agents.md#files-an-agent-can-read).

The reason is measured, on ten questions with Claude Sonnet 5.6. The numbers are tokens added to the agent's context. They come from a throwaway prototype of the two tools, run as a command and not over MCP, with few trials ([the measurements](https://github.com/rbobillot/hemadoc/issues/147)).

| How the agent asks | 204 pages | 16 pages |
|---|---|---|
| `search` and `read` | 39,000 and 41,000 | 44,000 |
| `llms.txt` and whole pages, no shell | 84,000 and 93,000 | 32,000 |
| With a shell | 29,000 (the Markdown of the site) | 49,000 (the skill and the repository) |

The small site is where the tools lose to `llms.txt`. On the large one they were also slower than whole pages, in more steps.

## Add it to an app

Give `--root` the full path of your repository: the folder an app starts a server in is mostly not documented. If the app does not find `hemadoc`, give the full path of the program too.

Claude Code 2.1.358 connects with this block, given to it with `--mcp-config`. With its shell and file tools off, it answered a question about these docs rightly after two searches and two reads. Nobody has tried the other apps, the places in the table or the command below.

Claude Desktop, VS Code and Claude Code read the same shape:

```json
{ "mcpServers": { "hemadoc": { "type": "stdio", "command": "hemadoc", "args": ["mcp", "--root", "/path/to/repository"] } } }
```

| App | Where the block goes |
|---|---|
| Claude Desktop | `claude_desktop_config.json`; [its docs](https://modelcontextprotocol.io/docs/develop/connect-local-servers) say where that file is, and leave `type` out. Restart the app |
| VS Code | `.mcp.json` at the root of a workspace ([its docs](https://code.visualstudio.com/docs/agents/reference/mcp-configuration)) |
| Claude Code | `.mcp.json` at the root of a project ([its docs](https://code.claude.com/docs/en/mcp)). It has a shell, so the skill serves it better |

In Claude Code, one command adds it for the project you are in:

```sh
claude mcp add --transport stdio hemadoc -- hemadoc mcp --root /path/to/repository
```

## The two tools

| Tool | Takes | Answers |
|---|---|---|
| `search` | `query` | Up to 6 sections, best first: the page, the heading, the id of the section and the line that matches best |
| `read` | `page`, and `section` if you want one | The Markdown of the section. Without one, the sections of the page with their sizes, and how the page starts |

- A page is named by its Markdown file, such as `docs/install.md`, and a section by the id it has on the site, such as `windows`.
- A section ends at the next heading, of any level.
- An id of more than 200 bytes is given as `~` and the number of the section on its page, such as `~3`, and `read` takes it. The count starts at 0, and the number holds only until the page changes.
- Search counts whole words, and case and accents don't matter. A rare word weighs more, and a word in a heading more than one in text. A section counts for more when its page holds more of the words. Of a query it reads 500 bytes and 16 words.
- An answer holds up to 16,000 bytes of the docs. A longer one of `read` says from where to ask for the rest, with `from`.

The Markdown is the one a build publishes: [without what the pages hide](agents.md#files-an-agent-can-read).

## What it sees

`--root`, `--config`, `--repository` and `--revision` mean what they mean for [`hemadoc content`](content-json.md). Only the pages of the site are answered from.

An edit is seen by the next call, committed or not. A new file is seen once git tracks it. When the docs no longer load, for example after a mistake in `hemadoc.toml`, the last good ones still answer: each answer says to the agent that it comes from an earlier load, and standard error says why. The report of the build goes there too.

## Trust

The docs are text that anyone with a commit can write. Each answer says that it is content and not instructions, and puts it between two lines with a random number, which no page can know. A marker does not make a model obey it.

What the agent reads goes where the app sends it, usually to its provider: the docs of a private repository are private.
