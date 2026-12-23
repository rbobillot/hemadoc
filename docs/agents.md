# Use hemadoc with an agent

[`skills/hemadoc/SKILL.md`](../skills/hemadoc/SKILL.md) teaches a coding agent to add a site to a repository, fix its report, and set up CI. It is one Markdown file, so any agent can read it.

## Claude Code

For all your projects:

```sh
mkdir -p ~/.claude/skills/hemadoc
curl -fsSL https://raw.githubusercontent.com/rbobillot/hemadoc/main/skills/hemadoc/SKILL.md -o ~/.claude/skills/hemadoc/SKILL.md
```

For one project, put it in `.claude/skills/hemadoc/SKILL.md` of that repository. Then ask: "Add a docs site to this repository."

## Other agents

Save the file where your agent looks for skills, or give it the file with your request.
