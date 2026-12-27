# User guide

What each page of Token Usage shows. Pictures use sample data. Prefer to watch? See the
[49-second tour](media/tour.mp4).

- [Overview](#overview) · [Activity](#activity) · [Sessions](#sessions) · [Insights](#insights) · [Projects](#projects)
- [Menu bar and tray](#menu-bar-and-tray) · [Accounts](#accounts) · [Profiles](#profiles-work-and-personal) · [How cost works](#how-cost-works) · [Settings](#settings)

Two menus appear on most pages: the **device** (this one, or all of them with [sync](SYNC.md)) and the **account** or profile.

## Overview

![Overview page with token totals, plan limits and daily tokens](media/overview.png)

- **Totals:** tokens today and in the last 7, 30 or 90 days, sessions, active days, and the share used by subagents.
- **Plan limits:** for each account, how much of the 5-hour and weekly limit is used and when it resets, with earlier weeks
  beside it.
- **Daily tokens:** one column per day.

**No Claude limits?** Click **Turn On** in the Plan limits card. They appear after your next message in Claude
Code, on Pro and Max plans.

## Activity

![Activity page with a time of day heatmap, accounts and tokens per day](media/activity.png)

All time, to show habits rather than one period.

- **When you work:** how often you work at each hour of the week, tokens per day for a year, and each week's limit.
- **Where your tokens go:** models, top sessions and tool calls.
- **What you use:** skills, subagents, MCP servers, slash commands, hooks and effort levels.

Click a model, session, MCP server or skill for its details.

## Sessions

![List of all sessions with tool, project, account, model, start time and tokens](media/sessions-list.png)

Open the full list from **Activity → Top sessions → View all**, or from a project. Search by name, project, branch, model or account. Click
**Started** or **Tokens** to sort. The other column headers filter.

![Session details with tokens, cost, duration, requests and the resume command](media/session-details.png)

A session's details show tokens by kind (cache reads, cache writes, output, input), what it would cost at API prices, how long it took,
and the tools it used. **Resume this session** has the command to continue it (`claude --resume …` or `codex resume …`).

[Watch: find your biggest sessions (34 s)](media/sessions.mp4)

## Insights

![Insights page with a savings estimate per group and a list of habits](media/insights-page.png)

Finds habits in the last 30 days that used more tokens than needed. Each insight says how much of your usage it took, why, where
it happened and what to do. It uses fixed rules, not AI, and covers only the logs on this device.

| Insight | What to do |
|---|---|
| Sessions kept going too long | `/clear` between tasks, `/compact` at a natural break |
| Old sessions opened after a break | Compact before you leave, or start a new session |
| Model switched mid-session | Pick the model before you start |
| Huge command output | Keep only the last 100 lines |
| Same files read again | Describe the project structure in a skill |
| Same command kept failing | Stop after two tries and fix the cause |
| Build files were read | Block these folders in the project settings |
| Opus used for simple agents | Use Sonnet or Haiku for searches and tests |
| Too many agents for one task | Ask for one agent, or none, on small tasks |
| Opus used for small edits | Start small edits on Sonnet |
| `CLAUDE.md` is long | Trim to 200 lines, move the rest to skills |
| Same instructions typed often | Turn them into a skill |
| A loop ran while you were away | Stop loops before you leave |

Codex logs have less detail, so only some insights work for Codex. The page also shows whether you're on pace to reach your weekly
limit, and days with unusually high usage. The exact rules are in [INSIGHTS.md](INSIGHTS.md).

[Watch: use fewer tokens (32 s)](media/insights.mp4)

## Projects

![Projects page with a tile per project showing sessions, tokens and share](media/projects.png)

One tile per project folder, with its sessions, tokens, last use and share of the total. Open one for its tokens per day, models, accounts,
sessions, skills and MCP servers.

## Menu bar and tray

Closing the window keeps the app running. On macOS and Windows, click its icon for today's tokens and the 5-hour and weekly
limits of each account. Linux shows a menu instead. Choose **Quit** there to stop the app.

## Accounts

Each Claude Code or Codex config folder is its own account:

| Tool | Folders found automatically | Account name |
|---|---|---|
| Claude Code | `~/.claude`, `~/.config/claude`, `~/.claude-*`, `$CLAUDE_CONFIG_DIR` | email that folder is logged in to, else the folder name |
| Codex | `~/.codex`, `~/.codex-*`, `$CODEX_HOME` | email from `auth.json`, else the folder name |

On Windows `~` is `C:\Users\<you>`. Add other folders in **Settings → Config**.

**Two Claude accounts on one computer:** give each its own folder. Folders named `~/.claude-something` are found automatically.

```sh
alias claude-work='CLAUDE_CONFIG_DIR=~/.claude-work claude'
```

## Profiles (work and personal)

The logs don't say which account was used, so the app picks each session's profile in this order:

1. **Config folder rule**, e.g. `~/.claude-work` → Work
2. **Project folder rule**, e.g. `~/work` or `*/company/*` → Work
3. **The account logged in at the time**, e.g. `me@company.com` → Work. The app checks every 30 seconds while it runs.
4. **The default profile**

Set them up in **Settings → Config → Profiles**. Usage from before you installed the app goes to the first account it saw in that
folder; use project folder rules to correct that.

## How cost works

Cost is what the tokens **would cost at API prices**. On a Claude Pro or Max, or ChatGPT plan, you don't pay this. It appears in the
details of a session, model, MCP server or skill.

- Prices come from the public [LiteLLM price list](https://github.com/BerriAI/litellm), refreshed daily. A built-in list is used offline.
- Input, output, cache reads and cache writes are each priced separately.
- A model without a known price uses its family's price.
- Repeated log lines are counted once. How: [LOG-FORMATS.md](LOG-FORMATS.md).

## Settings

- **General:** device name, how often to refresh, open at login, Claude plan limits, updates, and saved history.
- **Config:** folders and profiles.
- **Data Sync:** sync, your devices, and what is sent. See the [sync guide](SYNC.md).

**Saved history** keeps your counts after Claude Code deletes old logs (after 30 days by default). It starts when you first run the app; logs
deleted before that can't be recovered.
