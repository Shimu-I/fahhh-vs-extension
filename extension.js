const vscode = require('vscode');
const path = require('path');
const { exec } = require('child_process');

// ─── Keywords that indicate a test-related command ──────────────────────────
const TEST_KEYWORDS = [
  'test', 'spec', 'jest', 'mocha', 'vitest', 'pytest', 'unittest',
  'rspec', 'karma', 'jasmine', 'cypress', 'playwright', 'ava',
  'tap', 'tape', 'nyc', 'coverage', 'xunit', 'nunit', 'junit',
  'phpunit', 'cargo test', 'go test', 'dotnet test', 'maven test',
  'gradle test',
];

let lastPlayTime = 0;
let statusBarItem;

// ─── Sound playback ─────────────────────────────────────────────────────────
function playFahhh() {
  const config = vscode.workspace.getConfiguration('fahhh');
  if (!config.get('enabled', true)) return;

  const cooldown = config.get('cooldownMs', 3000);
  const now = Date.now();
  if (now - lastPlayTime < cooldown) return;
  lastPlayTime = now;

  const customSound = config.get('customSoundPath', '');
  const soundFile = customSound || path.join(__dirname, 'fahhh.mp3');
  const volume = config.get('volume', 100);
  const vol = Math.round(volume);

  // Ordered list of CLI players to try (all support mp3)
  const players = [
    `mpv --no-video --volume=${vol} "${soundFile}"`,
    `ffplay -nodisp -autoexit -volume ${vol} "${soundFile}"`,
    `mpg123 -f ${Math.round((vol / 100) * 32768)} "${soundFile}"`,
    `mpg321 -g ${vol} "${soundFile}"`,
    `play "${soundFile}" vol ${vol / 100}`,              // sox
    `cvlc --play-and-exit --no-loop "${soundFile}"`,      // VLC
    `afplay -v ${vol / 100} "${soundFile}"`,               // macOS
    `powershell -c "(New-Object Media.SoundPlayer '${soundFile}').PlaySync()"`, // Windows
  ];

  tryPlay(players, 0, soundFile);
}

function tryPlay(players, index, soundFile) {
  if (index >= players.length) {
    vscode.window.showWarningMessage(
      'FAHHH: No audio player found! Install mpv, ffplay, mpg123, or sox.',
    );
    return;
  }

  const child = exec(players[index], (error) => {
    if (error) {
      tryPlay(players, index + 1, soundFile);
    }
  });

  // Don't let the child process keep Node alive
  if (child.unref) child.unref();
}

// ─── Helpers ────────────────────────────────────────────────────────────────
function isTestRelated(name) {
  if (!name) return false;
  const lower = name.toLowerCase();
  return TEST_KEYWORDS.some((kw) => lower.includes(kw));
}

function shouldReact(name) {
  const config = vscode.workspace.getConfiguration('fahhh');
  const onlyTest = config.get('onlyTestRelated', true);
  return !onlyTest || isTestRelated(name);
}

// ─── Status bar ─────────────────────────────────────────────────────────────
function createStatusBar(context) {
  statusBarItem = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Right,
    1000,
  );
  statusBarItem.command = 'fahhh.toggle';
  updateStatusBar();
  statusBarItem.show();
  context.subscriptions.push(statusBarItem);
}

function updateStatusBar() {
  const enabled = vscode.workspace.getConfiguration('fahhh').get('enabled', true);
  statusBarItem.text = enabled ? '$(megaphone) FAHHH' : '$(mute) FAHHH';
  statusBarItem.tooltip = enabled
    ? 'FAHHH is armed and ready 🔊 (click to disable)'
    : 'FAHHH is muted 🔇 (click to enable)';
}

// ─── Activation ─────────────────────────────────────────────────────────────
function activate(context) {
  console.log('FAHHH extension activated! 🔊');

  // Status bar
  createStatusBar(context);

  // Command: play test sound
  context.subscriptions.push(
    vscode.commands.registerCommand('fahhh.testSound', () => {
      // bypass cooldown for manual test
      lastPlayTime = 0;
      playFahhh();
      vscode.window.showInformationMessage('FAHHH! 🔊😱');
    }),
  );

  // Command: toggle on/off
  context.subscriptions.push(
    vscode.commands.registerCommand('fahhh.toggle', async () => {
      const config = vscode.workspace.getConfiguration('fahhh');
      const current = config.get('enabled', true);
      await config.update('enabled', !current, vscode.ConfigurationTarget.Global);
      updateStatusBar();
      vscode.window.showInformationMessage(
        !current ? 'FAHHH enabled! 🔊' : 'FAHHH disabled 🔇',
      );
    }),
  );

  // Listen for config changes to update status bar
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration('fahhh')) {
        updateStatusBar();
      }
    }),
  );

  // ── Detection Method 1: Task failures ───────────────────────────────────
  context.subscriptions.push(
    vscode.tasks.onDidEndTaskProcess((event) => {
      const config = vscode.workspace.getConfiguration('fahhh');
      if (!config.get('detectTaskFailures', true)) return;

      if (event.exitCode && event.exitCode !== 0) {
        const taskName = event.execution.task.name || '';
        const taskSource = event.execution.task.source || '';
        if (shouldReact(taskName) || shouldReact(taskSource)) {
          playFahhh();
        }
      }
    }),
  );

  // ── Detection Method 2: Terminal shell execution failures ───────────────
  if (vscode.window.onDidEndTerminalShellExecution) {
    context.subscriptions.push(
      vscode.window.onDidEndTerminalShellExecution((event) => {
        const config = vscode.workspace.getConfiguration('fahhh');
        if (!config.get('detectTerminalFailures', true)) return;

        if (event.exitCode && event.exitCode !== 0) {
          const commandLine =
            event.execution.commandLine?.value ||
            event.execution.commandLine ||
            '';
          if (shouldReact(String(commandLine))) {
            playFahhh();
          }
        }
      }),
    );
  }
}

// ─── Deactivation ───────────────────────────────────────────────────────────
function deactivate() {
  console.log('FAHHH extension deactivated. Peace and quiet… for now.');
}

module.exports = { activate, deactivate };