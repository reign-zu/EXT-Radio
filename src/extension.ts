import * as vscode from 'vscode';
import { randomBytes } from 'crypto';
 
const API = 'https://de1.api.radio-browser.info';
const USER_AGENT = 'web-radio-vscode/0.0.1';
const FAV_KEY = 'favorites';
 
interface Station {
  stationuuid: string;
  name: string;
  url_resolved: string;
  country: string;
  bitrate: number;
  tags: string;
}
 
interface Country {
  name: string;
  iso_3166_1: string;
  stationcount: number;
}
 
interface Msg {
  type: string;
  q?: string;
  cc?: string;
  station?: Station;
}
 
// run inside extension host
async function apifunc<query>(path: string): Promise<query> {
  //get the response and store in a json, also send the user agent so users will not be blocked
  const response = await fetch(API + path, { headers: { 'User-Agent': USER_AGENT } });
  if (!response.ok) {
    throw new Error(`EXT Radio Response: ${response.status}`);
  }
  return (await response.json()) as query;
}
 

function stationQuery(find: Record<string, string>): string {
  const param = new URLSearchParams({
    limit: '50',
    hidebroken: 'true',
    order: 'clickcount',
    reverse: 'true',
    is_https: 'true',
    ...find,
  });
  return `/json/stations/search?${param.toString()}`; // will return station enclosed as a string
}
 



//side activity bar
class RadioView implements vscode.WebviewViewProvider {
  private view?: vscode.WebviewView;
 
  constructor(
    private store: vscode.Memento,
    private status: vscode.StatusBarItem
  ) {}
 
  resolveWebviewView(view: vscode.WebviewView) {
    this.view = view;
    view.webview.options = { enableScripts: true };
    view.webview.html = getHtml(randomBytes(16).toString('hex'));
    view.webview.onDidReceiveMessage((mess: Msg) => this.onMessage(mess));
  }
 
  stop() {
    this.view?.webview.postMessage({ type: 'stop' });
    this.status.hide();
  }
 
  private post(msg: object) {
    this.view?.webview.postMessage(msg);
  }
 
  private favorites(): Station[] {
    return this.store.get<Station[]>(FAV_KEY, []);
  }
 
  private async onMessage(messfilter: Msg) {

    const countries = await apifunc<Country[]>('/json/countries');

    try {
      switch (messfilter.type) {

        case 'ready': {
          this.post({
             type: 'favorites', list: this.favorites() 
            });

          this.post({
            type: 'countries',
            list: countries.filter((country) => country.stationcount > 0 && country.iso_3166_1).sort((a, b) => a.name.localeCompare(b.name)),
          });

          await this.browse('');
          break;
        }

        case 'search': {
          const query = (messfilter.q ?? '').trim(); // 'q' is reffered in the Msg Interface
          const list = await apifunc<Station[]>(stationQuery({ name: query }));
          
          if (!query) {
            return;
          }
          this.post({ type: 'stations', list, title: `Results for "${query}"` });
          break;
        }

        case 'browse':
          await this.browse(messfilter.cc ?? '');
          break;

        case 'toggleFav': {
          const favestat = messfilter.station;
          const favs = this.favorites();
          
          if (!favestat) {
            return;
          }
          const next = favs.some((f) => f.stationuuid === favestat.stationuuid) ? favs.filter((f) => f.stationuuid !== favestat.stationuuid) : [...favs, favestat];

          await this.store.update(FAV_KEY, next);
          this.post({ type: 'favorites', list: next });
          break;
        }
        case 'played': {
          const playedstat = messfilter.station;
          if (!playedstat) {
            return;
          }
          this.status.text = `$(broadcast) ${playedstat.name.trim()}`;
          this.status.tooltip = 'Click to stop';
          this.status.show();

          fetch(`${API}/json/url/${playedstat.stationuuid}`, {
            headers: { 'User-Agent': USER_AGENT },
          }).catch(() => {});
          break;
        }
        case 'stopped':
          this.status.hide();
          break;
      }
    } catch (e) {
      this.post({ type: 'error', message: (e as Error).message });
    }
  }
 
  private async browse(cc: string) {
    const list = await apifunc<Station[]>(stationQuery(cc ? { countrycode: cc } : {}));
    this.post({ type: 'stations', list, title: cc ? `Popular in ${cc}` : 'Popular worldwide' });
  }
}


export function activate(ctx: vscode.ExtensionContext) {
  const status = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 0);
  status.command = 'EXT-Radio.stop';
 
  const provider = new RadioView(ctx.globalState, status);
 
  ctx.subscriptions.push(
    status,
    vscode.window.registerWebviewViewProvider('EXT-Radio.player', provider, {
      // keep the page (and the audio) alive when the sidebar is hidden
      webviewOptions: { retainContextWhenHidden: true },
    }),
    vscode.commands.registerCommand('EXT-Radio.stop', () => provider.stop())
  );
}
 
export function deactivate() {}
 
// ---------- Webview page ----------
function getHtml(nonce: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy"
  content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}'; media-src https: http:;">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
  body { font-family: var(--vscode-font-family); color: var(--vscode-foreground); padding: 8px; }
  input, select { width: 100%; box-sizing: border-box; margin-bottom: 6px; padding: 4px 6px;
    background: var(--vscode-input-background); color: var(--vscode-input-foreground);
    border: 1px solid var(--vscode-input-border, transparent); }
  button { cursor: pointer; }
  .btn { background: var(--vscode-button-background); color: var(--vscode-button-foreground);
    border: none; padding: 4px 10px; }
  .btn:hover { background: var(--vscode-button-hoverBackground); }
  .tabs { display: flex; gap: 4px; margin: 6px 0; }
  .tabs .btn.off { background: var(--vscode-button-secondaryBackground); color: var(--vscode-button-secondaryForeground); }
  .row { display: flex; align-items: center; gap: 6px; padding: 4px 6px; cursor: pointer; }
  .row:hover { background: var(--vscode-list-hoverBackground); }
  .row.active { background: var(--vscode-list-activeSelectionBackground); color: var(--vscode-list-activeSelectionForeground); }
  .info { flex: 1; min-width: 0; }
  .name { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .meta, .empty, #status { font-size: 0.85em; color: var(--vscode-descriptionForeground); }
  .icon { background: none; border: none; color: inherit; font-size: 1.1em; }
  #now { font-weight: bold; margin: 6px 0 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  audio { width: 100%; }
  h4 { margin: 8px 0 4px; }
</style>
</head>
<body>
  <input id="q" type="text" placeholder="Search stations (jazz, lofi, BBC...)">
  <button class="btn" id="go">Search</button>
  <select id="country"><option value="">Worldwide</option></select>
 
  <div id="now">Nothing playing</div>
  <audio id="audio" controls></audio>
  <button class="btn" id="stop">Stop</button>
  <div id="status"></div>
 
  <div class="tabs">
    <button class="btn" id="tabBrowse">Browse</button>
    <button class="btn off" id="tabFav">Favorites</button>
  </div>
  <h4 id="title"></h4>
  <div id="list"></div>
 
<script nonce="${nonce}">
  const vscode = acquireVsCodeApi();
  const $ = function (id) { return document.getElementById(id); };
  const audio = $('audio');
  let stations = [];
  let favs = [];
  let tab = 'browse';
  let current = null;
 
  function setStatus(t) { $('status').textContent = t; }
 
  function render() {
    const list = $('list');
    list.textContent = '';
    const items = tab === 'fav' ? favs : stations;
    if (!items.length) {
      const p = document.createElement('p');
      p.className = 'empty';
      p.textContent = tab === 'fav' ? 'No favorites yet.' : 'No stations found.';
      list.appendChild(p);
      return;
    }
    items.forEach(function (s) {
      const row = document.createElement('div');
      row.className = 'row' + (current && current.stationuuid === s.stationuuid ? ' active' : '');
 
      const info = document.createElement('div');
      info.className = 'info';
      const name = document.createElement('div');
      name.className = 'name';
      name.textContent = s.name.trim() || 'Unnamed';
      const meta = document.createElement('div');
      meta.className = 'meta';
      meta.textContent = [s.country, s.bitrate ? s.bitrate + 'kbps' : ''].filter(Boolean).join(' - ');
      info.append(name, meta);
 
      const star = document.createElement('button');
      star.className = 'icon';
      star.title = 'Toggle favorite';
      star.textContent = favs.some(function (f) { return f.stationuuid === s.stationuuid; }) ? '\\u2605' : '\\u2606';
      star.onclick = function (e) {
        e.stopPropagation();
        vscode.postMessage({ type: 'toggleFav', station: s });
      };
 
      row.append(info, star);
      row.onclick = function () { play(s); };
      list.appendChild(row);
    });
  }
 
  function play(s) {
    current = s;
    setStatus('');
    audio.src = s.url_resolved;
    audio.play().catch(function (e) { setStatus('Could not play: ' + e.message); });
    $('now').textContent = s.name.trim();
    vscode.postMessage({ type: 'played', station: s });
    render();
  }
 
  function stop() {
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    current = null;
    $('now').textContent = 'Nothing playing';
    vscode.postMessage({ type: 'stopped' });
    render();
  }
 
  function setTab(t) {
    tab = t;
    $('tabBrowse').className = 'btn' + (t === 'browse' ? '' : ' off');
    $('tabFav').className = 'btn' + (t === 'fav' ? '' : ' off');
    $('title').style.display = t === 'browse' ? '' : 'none';
    render();
  }
 
  function search() {
    const q = $('q').value.trim();
    if (!q) { return; }
    setStatus('Searching...');
    setTab('browse');
    vscode.postMessage({ type: 'search', q: q });
  }
 
  $('go').onclick = search;
  $('q').addEventListener('keydown', function (e) { if (e.key === 'Enter') { search(); } });
  $('country').onchange = function () {
    setStatus('Loading...');
    setTab('browse');
    vscode.postMessage({ type: 'browse', cc: $('country').value });
  };
  $('stop').onclick = stop;
  $('tabBrowse').onclick = function () { setTab('browse'); };
  $('tabFav').onclick = function () { setTab('fav'); };
  audio.addEventListener('error', function () {
    setStatus('Stream failed to load (offline, or not playable in VS Code).');
  });
 
  window.addEventListener('message', function (e) {
    const m = e.data;
    if (m.type === 'stations') {
      stations = m.list;
      $('title').textContent = m.title;
      setStatus('');
      render();
    } else if (m.type === 'favorites') {
      favs = m.list;
      render();
    } else if (m.type === 'countries') {
      m.list.forEach(function (c) {
        const o = document.createElement('option');
        o.value = c.iso_3166_1;
        o.textContent = c.name;
        $('country').appendChild(o);
      });
    } else if (m.type === 'stop') {
      stop();
    } else if (m.type === 'error') {
      setStatus(m.message);
    }
  });
 
  vscode.postMessage({ type: 'ready' });
</script>
</body>
</html>`;
}
 
