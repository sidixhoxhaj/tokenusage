<p align="center">
  <img src="src-tauri/icons/128x128@2x.png" alt="Token Usage app icon" width="112">
</p>

<h1 align="center">Token Usage</h1>

<p align="center">
  <strong>See where your Claude Code and Codex tokens go.</strong><br>
  Usage, plan limits and cost, from the logs already on your computer.
</p>

<p align="center">
  <a href="https://github.com/sidixhoxhaj/tokenusage/releases/latest"><img src="https://img.shields.io/github/v/release/sidixhoxhaj/tokenusage?label=version" alt="Latest version"></a>
  <img src="https://img.shields.io/badge/works%20with-Claude%20Code%20%7C%20Codex-1f4e8c" alt="Works with Claude Code and Codex">
  <img src="https://img.shields.io/badge/telemetry-none-2e7d32" alt="No telemetry">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-1f4e8c" alt="MIT license"></a>
</p>

<p align="center">
  <a href="https://github.com/sidixhoxhaj/tokenusage/releases/latest"><img src="https://img.shields.io/badge/Download-macOS-1f4e8c?style=for-the-badge&logo=apple&logoColor=white" alt="Download for macOS" height="32"></a>
  <a href="https://github.com/sidixhoxhaj/tokenusage/releases/latest"><img src="https://img.shields.io/badge/Download-Windows-1f4e8c?style=for-the-badge" alt="Download for Windows" height="32"></a>
  <a href="https://github.com/sidixhoxhaj/tokenusage/releases/latest"><img src="https://img.shields.io/badge/Download-Linux-1f4e8c?style=for-the-badge&logo=linux&logoColor=white" alt="Download for Linux" height="32"></a>
</p>

<p align="center">
  <a href="docs/INSTALL.md">Install guide</a> ·
  <a href="docs/GUIDE.md">User guide</a> ·
  <a href="docs/FAQ.md">FAQ</a> ·
  <a href="SECURITY.md">Privacy</a>
</p>

<p align="center">
  <a href="docs/media/tour.mp4"><img src="docs/media/tour.gif" alt="Tour of Token Usage: overview, plan limits, activity heatmap, session details, insights and projects"></a>
</p>

<p align="center">
  <strong>Watch:</strong>
  <a href="docs/media/tour.mp4">Full tour (49 s)</a> ·
  <a href="docs/media/sessions.mp4">Find your biggest sessions (34 s)</a> ·
  <a href="docs/media/insights.mp4">Use fewer tokens (32 s)</a><br>
  <sub>All videos and pictures show sample data.</sub>
</p>

**Token Usage is a free, open-source desktop app for macOS, Windows and Linux that tracks your Claude Code and OpenAI
Codex usage.** It shows tokens, plan limits, what each session would cost at API prices, and which
projects, models and sessions use the most.

## Why Token Usage

- **Know before you hit a limit.** See your 5-hour and weekly limits, when they reset, and whether you're on pace to run out.
- **Find what uses your tokens.** Break usage down by project, model, session, subagent, MCP server and skill.
- **Use fewer tokens.** Insights points out habits that use more than needed and says what to do about each one.
- **Keep it private.** No API key, no proxy, no telemetry. Your prompts and code stay on your computer.
- **Keep your history.** Your counts stay after Claude Code deletes its old logs.

## Install

Download the installer for your system from the [latest release](../../releases/latest):

| System | File |
|---|---|
| macOS (Apple Silicon) | `Token.Usage_x.y.z_Mac-Apple-Silicon.dmg` |
| macOS (Intel) | `Token.Usage_x.y.z_Mac-Intel.dmg` |
| Windows | `Token.Usage_x.y.z_x64-setup.exe` |
| Ubuntu, Debian | `Token.Usage_x.y.z_amd64.deb` |
| Fedora | `Token.Usage-x.y.z-1.x86_64.rpm` |

The builds aren't signed with an Apple or Microsoft certificate, so the first launch needs one extra step. On
macOS, open the app once, then click **Open Anyway** in **System Settings → Privacy & Security**. On Windows,
click **More info → Run anyway**. More in the [install guide](docs/INSTALL.md).

## Features

- **Plan limits:** how much of your 5-hour and weekly limits you've used, when they reset, and whether you're on
  pace to run out. Also in the menu bar or system tray.
- **Tokens over time:** today, the last 7, 30 or 90 days, and every day of the year.
- **When you work:** a heatmap by weekday and hour.
- **What uses the most:** projects, models, sessions, tool calls, MCP servers, skills, subagents and hooks.
- **Every session:** search, sort and filter them, see what each would cost at API prices, and copy the command
  to resume it.
- **Insights:** habits that use more tokens than needed, and what to do about each one.
- **Work and personal:** split usage by profile and account, even when they share one `~/.claude` folder.
- **All your computers:** optional sync through your own Supabase project. Only counts are sent, never prompts or code.

| | |
|---|---|
| ![Overview page with today's tokens, total tokens and plan limits for three accounts](docs/media/overview.png) | ![Activity page with a weekday by hour heatmap and tokens per day](docs/media/activity.png) |
| ![Session details with tokens, API cost, duration and the resume command](docs/media/session-details.png) | ![Insights page listing habits that use extra tokens](docs/media/insights-page.png) |

## Supported tools and systems

| | |
|---|---|
| **Works with** | Claude Code (Anthropic) and Codex (OpenAI) |
| **Runs on** | macOS (Apple Silicon and Intel), Windows, Linux (`.deb` and `.rpm`) |
| **Reads** | Session logs in `~/.claude/projects` and `~/.codex/sessions` |
| **Needs** | Claude Code or Codex on the same computer. No API key, account or proxy |
| **Price** | Free and open source (MIT) |
| **Privacy** | Works from local logs, no telemetry. Optional sync to your own Supabase project |
| **Built with** | Tauri 2, Rust, React and TypeScript |
| **Earlier name** | MyCode Stats |

## How it works

1. **Find:** Claude Code and Codex write a log of every session on your computer. The app finds their folders,
   including extra ones such as `~/.claude-work`.
2. **Count:** it reads the token counts in those logs and adds them up per hour, project, model and session. Claude Code
   repeats the same usage on several lines, and Codex logs running totals, so the app removes duplicates and counts
   only what's new.
3. **Price:** it multiplies each kind of token by its API price from the public
   [LiteLLM price list](https://github.com/BerriAI/litellm). A built-in list is used offline.
4. **Keep:** it saves the counts, so your history stays after Claude Code deletes old logs (after 30 days by default).

It never sits between you and the API, so it uses no tokens and doesn't change your requests. The one setting it can change
is Claude Code's status line: if you turn on Claude plan limits, the app uses it to read them, and undoes the change when you turn
them off.

## Privacy

Everything works offline from logs on your computer. **Prompts, replies, file contents and full paths never leave
it.** If you turn on sync, only counts and names go to a Supabase project you own. The app also downloads a public price
list and checks GitHub for updates. [SECURITY.md](SECURITY.md) lists every field that can leave the device.

## What it doesn't do

- **Other tools:** it tracks only Claude Code and Codex, not claude.ai chats, ChatGPT or Cursor.
- **Your bill:** it doesn't show what Anthropic or OpenAI charge you.
- **Deleted logs:** it can't recover logs deleted before you first ran it.
- **Claude limits on API keys:** Claude plan limits need a Pro or Max plan.
- **Phones:** there is no mobile app.

## FAQ

Token Usage answers questions like these:

- How many tokens did I use in Claude Code or Codex today, this week or this month?
- How close am I to my 5-hour or weekly limit, and when does it reset?
- What would my Claude Pro, Claude Max or ChatGPT plan usage cost at API prices?
- Which project, model or session used the most tokens?
- How much do subagents, MCP servers, skills and hooks add?
- Why do I reach my limit so fast, and what can I change?
- How is my usage split between work and personal accounts, or between computers?

**How do I check my Claude Code token usage?** Install Token Usage and open it. It finds your logs and shows your usage
right away.

**How do I check my Codex usage?** The same way: Codex appears next to Claude Code. Codex versions before about 0.30 didn't log
token counts, so those sessions are missing.

**How do I see my Claude Code weekly limit?** Turn on **Settings → General → Show Claude plan limits**. It appears after your
next message in Claude Code. Codex limits need no setup.

**How can I use fewer tokens?** Open **Insights**. It finds habits such as very long sessions, huge command output, or Opus used for
small edits, and says what to do about each one. It uses fixed rules, not AI.

**Can I get the data as JSON?** Yes, with the command-line tool in this repo (needs Rust):

```sh
cargo run -p tokenusage-core --bin tokenusage-cli            # summary in the terminal
cargo run -p tokenusage-core --bin tokenusage-cli -- --json  # all data as JSON
```

The JSON includes project names, folder paths and account emails, so check it before you share it.

<details>
<summary><strong>What do the numbers mean?</strong></summary>

| Term | Meaning |
|---|---|
| **Tokens** | Fresh input + output + cache reads + cache writes. Reasoning tokens are already part of output. |
| **Cache reads** | The part of a session the model has already seen, sent again with each request. Usually most of the total, and much cheaper than fresh input. |
| **Cost** | What the same tokens would cost at API prices. On a subscription you pay your plan's price, not this. |
| **5-hour and weekly limits** | How much of your plan's limit is used, as reported by Claude Code or Codex. |
| **Session** | One conversation in Claude Code or Codex. |
| **Subagent** | A helper agent that a session starts. Its tokens are counted and also shown as a share. |
| **Account** | One Claude Code or Codex config folder, named after the email it's logged in to. |
| **Profile** | A group you define, such as Work or Personal, set by folder, project or account. |

</details>

More answers in the [FAQ](docs/FAQ.md).

## Documentation

| For | Read |
|---|---|
| Installing, updating, uninstalling | [Install guide](docs/INSTALL.md) |
| What every page and setting does | [User guide](docs/GUIDE.md) |
| Several computers | [Sync guide](docs/SYNC.md) |
| Quick answers | [FAQ](docs/FAQ.md) |
| What leaves your computer | [Security and privacy](SECURITY.md) |
| How it works | [Architecture](docs/ARCHITECTURE.md), [log formats](docs/LOG-FORMATS.md), [decisions](docs/adr/README.md) |
| Building it yourself | [Development](docs/DEVELOPMENT.md) |
| AI assistants and coding agents | [llms.txt](llms.txt), [AGENTS.md](AGENTS.md) |

## Feedback

Found a bug or have an idea? [Open an issue](https://github.com/sidixhoxhaj/tokenusage/issues/new/choose).
Pull requests are limited to the project's collaborators; see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE). You can use, change and share it, as long as you keep the copyright notice.

Token Usage is an independent project, not made or endorsed by Anthropic or OpenAI.
