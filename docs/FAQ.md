# FAQ

## What is Token Usage?

A free, open-source desktop app for macOS, Windows and Linux that shows how much you use Claude Code and OpenAI Codex: tokens, plan limits, API-equivalent
cost, and which projects, models and sessions use the most.

## How do I see my Claude Code token usage?

[Install Token Usage](INSTALL.md) and open it. It finds the logs in `~/.claude/projects` and shows your usage right away. You don't need an API key or to change how
you run Claude Code.

## How do I see my Codex token usage?

The same way. It reads `~/.codex/sessions` and shows Codex next to Claude Code. Codex versions before about 0.30 didn't log token counts, so those
sessions are missing.

## Can it show my Claude 5-hour and weekly limits?

Yes, on Pro and Max plans. Turn on **Settings → General → Show Claude plan limits**. Codex limits show up without setup.

## Why does it say my usage costs hundreds of dollars?

That's what the same tokens would cost at API prices. On a subscription you pay your plan's price, not this. See [how cost works](GUIDE.md#how-cost-works).

## Why are my token numbers so high?

Most are cache reads. Claude Code sends the whole session again with each request, and the part already cached counts as cache reads, which are much
cheaper than fresh input. A session's details show the split.

## Does it read or upload my prompts and code?

It reads the logs on your computer, which contain them, but never uploads them. With sync on, only counts and names (such as project folder names and your account email) go to
your own Supabase project. There is no telemetry. The full list is in [SECURITY.md](../SECURITY.md).

## Does it slow down Claude Code or use tokens?

It uses no tokens and doesn't sit between you and the API. It reads log files after they are written.

## Can I track work and personal accounts separately?

Yes, with [profiles](GUIDE.md#profiles-work-and-personal), even if both accounts share one `~/.claude` folder.

## Can I combine several computers?

Yes, with [sync](SYNC.md) through your own Supabase project.

## Why is my older usage missing?

Claude Code deletes logs after 30 days by default. Token Usage saves the counts from its first run on, but can't recover logs that were already deleted.

## Does it support claude.ai, ChatGPT or Cursor?

No, only Claude Code and Codex. The claude.ai app keeps no token logs on your computer, and Cursor's local data has no reliable token counts.

## Why does my computer warn me when I open it?

The builds aren't signed with an Apple or Microsoft certificate. [What to do](INSTALL.md#first-launch).

## Is it open source?

Yes, under the [MIT license](../LICENSE).

## Is it made by Anthropic or OpenAI?

No. It's an independent project.

## The numbers look wrong. What can I do?

[Open an issue](https://github.com/sidixhoxhaj/tokenusage/issues/new/choose) and describe what you see. Don't paste log lines; they can contain private content.
