import * as vscode from 'vscode';
import { randomBytes } from 'crypto';
import { parseCountries, parseStation, parseStations, Station } from './stations';
import { fetchRadioData, stationQuery } from './radioBrowser';
import { getHtml } from './webview';

const FAV_KEY = 'favorites';
const HISTORY_KEY = 'history';
const MAX_HISTORY_ITEMS = 20;
const MESSAGE_TYPES = new Set(['ready', 'search', 'browse', 'toggleFav', 'played', 'stopped', 'removeHistory', 'clearHistory']);

interface Msg {
  type: string;
  q?: string;
  cc?: string;
  station?: unknown;
  stationuuid?: string;
  requestId?: number;
}

function isMessage(value: unknown): value is Msg {
  if (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    'type' in value &&
    typeof value.type === 'string' &&
    MESSAGE_TYPES.has(value.type)
  ) {
    const message = value as Record<string, unknown>;
    switch (message.type) {
      case 'search':
        return typeof message.q === 'string' && message.q.length <= 200 && Number.isSafeInteger(message.requestId);
      case 'browse':
        return Number.isSafeInteger(message.requestId) && (message.cc === undefined ||
          (typeof message.cc === 'string' && (message.cc === '' || /^[A-Z]{2}$/.test(message.cc))));
      case 'toggleFav':
      case 'played':
        return 'station' in message;
      case 'removeHistory':
        return typeof message.stationuuid === 'string' &&
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(message.stationuuid);
      case 'clearHistory':
      case 'stopped':
        return true;
      case 'ready':
        return Number.isSafeInteger(message.requestId);
      default:
        return false;
    }
  }
  return false;
}

export class RadioView implements vscode.WebviewViewProvider {
  private view?: vscode.WebviewView;
  private stationRequest = 0;

  constructor(
    private store: vscode.Memento,
    private status: vscode.StatusBarItem,
    private extensionUri: vscode.Uri
  ) {}

  resolveWebviewView(view: vscode.WebviewView) {
    this.view = view;
    const mediaRoot = vscode.Uri.joinPath(this.extensionUri, 'media');
    const stylesheet = view.webview.asWebviewUri(vscode.Uri.joinPath(mediaRoot, 'tailwind.css'));
    const hlsScript = view.webview.asWebviewUri(vscode.Uri.joinPath(mediaRoot, 'hls.min.js'));
    view.webview.options = { enableScripts: true, localResourceRoots: [mediaRoot] };
    view.webview.html = getHtml(
      randomBytes(16).toString('hex'), stylesheet.toString(), hlsScript.toString(), view.webview.cspSource
    );
    view.webview.onDidReceiveMessage((message: unknown) => this.onMessage(message));
  }

  stop() {
    this.view?.webview.postMessage({ type: 'stop' });
    this.status.hide();
  }
 
  private post(msg: object) {
    this.view?.webview.postMessage(msg);
  }

  private favorites(): Station[] {
    return parseStations(this.store.get<unknown>(FAV_KEY, []));
  }

  private history(): Station[] {
    const stored = this.store.get<unknown>(HISTORY_KEY, []);
    if (!Array.isArray(stored)) return [];
    const seen = new Set<string>();
    return parseStations(stored)
      .filter((station) => {
        if (seen.has(station.stationuuid)) return false;
        seen.add(station.stationuuid);
        return true;
      })
      .slice(0, MAX_HISTORY_ITEMS);
  }

  private async saveHistory(stations: Station[]) {
    const unique = new Map(stations.map((station) => [station.stationuuid, station]));
    const next = [...unique.values()].slice(0, MAX_HISTORY_ITEMS);
    await this.store.update(HISTORY_KEY, next);
    this.post({ type: 'history', list: next });
  }

  private async onMessage(message: unknown) {
    if (!isMessage(message)) {
      this.post({ type: 'error', message: 'Received an invalid player request.' });
      return;
    }

    let request: number | undefined;
    try {
      switch (message.type) {
        case 'ready': {
          request = ++this.stationRequest;
          const requestId = message.requestId ?? 0;
          this.post({ type: 'favorites', list: this.favorites() });
          this.post({ type: 'history', list: this.history() });
          const [countryResult, trendingResult] = await Promise.allSettled([
            fetchRadioData('/json/countries'),
            this.browse('', request, requestId),
          ]);
          // Ignore startup data if a newer search or country selection has started.
          if (request !== this.stationRequest) return;
          if (countryResult.status === 'fulfilled') {
            const countries = parseCountries(countryResult.value);
            this.post({
              type: 'countries',
              list: countries
                .filter((country) => country.stationcount > 0)
                .sort((a, b) => a.name.localeCompare(b.name)),
            });
          }
          if (trendingResult.status === 'rejected') throw trendingResult.reason;
          break;
        }
        case 'search': {
          request = ++this.stationRequest;
          const requestId = message.requestId ?? 0;
          const query = (message.q ?? '').trim();
          if (!query) {
            this.post({ type: 'stations', list: [], title: 'Search stations', requestId });
            return;
          }
          const list = parseStations(await fetchRadioData(stationQuery({ name: query })));
          if (request !== this.stationRequest) return;
          this.post({ type: 'stations', list, title: `Results for "${query}"`, requestId });
          break;
        }
        case 'browse': {
          request = ++this.stationRequest;
          await this.browse(message.cc ?? '', request, message.requestId ?? 0);
          break;
        }
        case 'toggleFav': {
          const station = parseStation(message.station);
          if (!station) {
            this.post({ type: 'error', message: 'Cannot favorite an invalid or insecure station.' });
            return;
          }
          const favs = this.favorites();
          const next = favs.some((favorite) => favorite.stationuuid === station.stationuuid)
            ? favs.filter((favorite) => favorite.stationuuid !== station.stationuuid)
            : [...favs, station];
          await this.store.update(FAV_KEY, next);
          this.post({ type: 'favorites', list: next });
          break;
        }
        case 'played': {
          const station = parseStation(message.station);
          if (!station) {
            this.post({ type: 'error', message: 'Cannot play an invalid or insecure station.' });
            return;
          }
          await this.saveHistory([
            station,
            ...this.history().filter((item) => item.stationuuid !== station.stationuuid),
          ]);
          const statusName = station.name.replace(/\$\(/g, '(').slice(0, 80);
          this.status.text = `$(broadcast) ${statusName}`;
          this.status.tooltip = 'Click to stop';
          this.status.show();
          break;
        }
        case 'removeHistory': {
          await this.saveHistory(this.history().filter((station) => station.stationuuid !== message.stationuuid));
          break;
        }
        case 'clearHistory':
          await this.saveHistory([]);
          break;
        case 'stopped':
          this.status.hide();
          break;
      }
    } catch (e) {
      if (request !== undefined && request !== this.stationRequest) return;
      const timedOut = e instanceof Error && (e.name === 'TimeoutError' || e.name === 'AbortError');
      this.post({
        type: 'error',
        ...(message.requestId !== undefined ? { requestId: message.requestId } : {}),
        message: timedOut
          ? 'EXT Radio timed out. Check your internet connection and try again.'
          : e instanceof Error ? e.message : 'An unexpected player error occurred.',
      });
    }
  }

  private async browse(cc: string, request: number, requestId: number) {
    if (cc && !/^[A-Z]{2}$/.test(cc)) {
      this.post({ type: 'error', message: 'Select a valid country.' });
      return;
    }
    const list = parseStations(await fetchRadioData(stationQuery(cc ? { countrycode: cc } : {})));
    // A slow response must never replace results from a newer user action.
    if (request !== this.stationRequest) return;
    this.post({ type: 'trending', list, title: 'Listen to', requestId });
  }
}


