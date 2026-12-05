import * as vscode from 'vscode';
import { RadioView } from './radioView';

export function activate(ctx: vscode.ExtensionContext) {
  const status = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 0);
  status.command = 'EXT-Radio.stop';

  const provider = new RadioView(ctx.globalState, status, ctx.extensionUri);

  ctx.subscriptions.push(
    status,
    vscode.window.registerWebviewViewProvider('EXT-Radio.player', provider, {
      // keep the page (and the audio) alive when the sidebar is hidden
      webviewOptions: { retainContextWhenHidden: true },
    }),
    vscode.commands.registerCommand('EXT-Radio.stop', () => provider.stop())
  );
}
