# FAHHH – Test Failure Sound 🔊😱

> **Someone should make a VS Code extension which plays "FAAAAH" sound whenever a test fails.**
>
> Done. You're welcome.

![FAHHH](https://img.shields.io/badge/FAHHH-🔊-red?style=for-the-badge)

## What it does

Plays a glorious **"FAAAAH"** scream whenever your tests fail. Because suffering should be heard, not just seen in red text.

### Detection methods

| Method | What it catches |
|--------|----------------|
| **Task failures** | VS Code test tasks that exit with a non-zero code |
| **Terminal failures** | Commands like `npm test`, `pytest`, `jest`, etc. that fail in the integrated terminal (requires shell integration) |

## Commands

| Command | Description |
|---------|-------------|
| `FAHHH: Play Test Sound` | Manually trigger the FAHHH sound (for testing or fun) |
| `FAHHH: Toggle On/Off` | Quick toggle – also available via the status bar icon |

## Settings

| Setting | Default | Description |
|---------|---------|-------------|
| `fahhh.enabled` | `true` | Enable/disable the extension |
| `fahhh.customSoundPath` | `""` | Path to your own custom scream sound file |
| `fahhh.detectTaskFailures` | `true` | React to VS Code task failures |
| `fahhh.detectTerminalFailures` | `true` | React to terminal command failures |
| `fahhh.onlyTestRelated` | `true` | Only react to test-related commands. Set to `false` for maximum chaos. |
| `fahhh.volume` | `100` | Volume level (0–100) |
| `fahhh.cooldownMs` | `3000` | Minimum ms between consecutive screams |

## Requirements

You need **one** of these audio players installed on your system:

- **mpv** (recommended) – `sudo apt install mpv`
- **ffplay** (from ffmpeg) – `sudo apt install ffmpeg`
- **mpg123** – `sudo apt install mpg123`
- **sox** – `sudo apt install sox libsox-fmt-mp3`
- **VLC** – `sudo apt install vlc`
- **afplay** – built-in on macOS 🍎

## Installation

### From source

```bash
# Clone the repo
git clone <repo-url>
cd fahhh-vs-extension

# Package it
npx @vscode/vsce package

# Install the .vsix
code --install-extension fahhh-0.0.1.vsix
```

### Development

1. Open this folder in VS Code
2. Press `F5` to launch the Extension Development Host
3. Run a failing test and enjoy the scream

## Status Bar

Look for the 📢 **FAHHH** indicator in the bottom-right of VS Code. Click it to toggle on/off.

## Pro Tips

- Set `fahhh.onlyTestRelated` to `false` if you want the scream on **every** terminal/task failure
- Replace the sound with your own by setting `fahhh.customSoundPath`
- Set `fahhh.cooldownMs` to `0` for rapid-fire screaming (not recommended for your sanity)

## License

MIT – Scream freely.
