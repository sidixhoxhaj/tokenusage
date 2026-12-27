# Install Token Usage

Token Usage runs on macOS, Windows and Linux. You need Claude Code or Codex on the same computer; without
their logs there is nothing to show.

## Download

Get the file for your system from the [latest release](https://github.com/sidixhoxhaj/tokenusage/releases/latest):

| System | File |
|---|---|
| macOS, Apple Silicon (M1 and newer) | `Token.Usage_x.y.z_Mac-Apple-Silicon.dmg` |
| macOS, Intel | `Token.Usage_x.y.z_Mac-Intel.dmg` |
| Windows, 64-bit | `Token.Usage_x.y.z_x64-setup.exe` |
| Ubuntu, Debian | `Token.Usage_x.y.z_amd64.deb` |
| Fedora | `Token.Usage-x.y.z-1.x86_64.rpm` |

## First launch

The builds aren't signed with an Apple or Microsoft certificate, so your system warns you once.

### macOS

1. Open the `.dmg` and drag **Token Usage** to **Applications**.
2. Open the app once. macOS blocks it.
3. Go to **System Settings → Privacy & Security** and click **Open Anyway**.

Or run this in Terminal: `xattr -dr com.apple.quarantine "/Applications/Token Usage.app"`

### Windows

1. Run the `-setup.exe`.
2. On the SmartScreen prompt, click **More info → Run anyway**.

### Linux

```sh
sudo apt install ./Token.Usage_*_amd64.deb       # Ubuntu, Debian
sudo dnf install ./Token.Usage-*.x86_64.rpm      # Fedora
```

## Set up

The app finds your Claude Code and Codex folders by itself. Two things are worth turning on in **Settings → General**:

- **Open at login:** the app notes which account you're logged in to only while it runs, and keeps your
  usage after Claude Code deletes old logs. Closing the window keeps it running in the menu bar or tray.
- **Show Claude plan limits:** Claude Code doesn't save its limits to its logs. This adds a small step to its
  status line so the app can read them. Codex limits need no setup.

Next: the [user guide](GUIDE.md).

## Updates

On macOS and Windows the app checks once a day and installs an update only after you click **Update & Restart**.
It refuses updates that aren't signed with the Token Usage key. On Linux it tells you when a new `.deb` or `.rpm` is out.
Turn checks off in **Settings → General → Updates**.

## Uninstall

1. If you turned on **Show Claude plan limits**, turn it off first. That restores Claude Code's status line.
2. If you use sync, **Settings → Data Sync → Danger zone** removes what this device uploaded.
3. Remove the app the usual way for your system.
