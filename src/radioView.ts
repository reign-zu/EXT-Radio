import * as vscode from 'vscode';
import { randomBytes } from 'crypto';
import { isStationUuid, parseCountries, parseStation, parseStations, Station } from './stations';
import { fetchRadioData, stationByUuidQuery, stationQuery } from './radioBrowser';
import { getHtml } from './webview';

const FAV_KEY = 'favorites';
const HISTORY_KEY = 'history';
const MAX_HISTORY_ITEMS = 20;

interface Msg {
  type: string;
  q?: string;
  tag?: string;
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
    typeof value.type === 'string'
  ) {
    const message = value as Record<string, unknown>;
    switch (message.type) {
      case 'search':
        return typeof message.q === 'string' && message.q.length <= 200 && Number.isSafeInteger(message.requestId) &&
          (message.tag === undefined || (typeof message.tag === 'string' && message.tag.length <= 100 &&
            !/[\u0000-\u001f\u007f]/.test(message.tag)));
      case 'browse':
        return Number.isSafeInteger(message.requestId) && (message.cc === undefined ||
          (typeof message.cc === 'string' && (message.cc === '' || /^[A-Z]{2}$/.test(message.cc))));
      case 'picks':
        return Number.isSafeInteger(message.requestId);
      case 'refreshStation':
        return Number.isSafeInteger(message.requestId) && isStationUuid(message.stationuuid);
      case 'toggleFav':
      case 'played':
        return 'station' in message;
      case 'removeHistory':
        return isStationUuid(message.stationuuid);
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

function uniqueStations(stations: Station[]): Station[] {
  const seen = new Set<string>();
  return stations.filter((station) => {
    if (seen.has(station.stationuuid)) return false;
    seen.add(station.stationuuid);
    return true;
  });
}

export class RadioView implements vscode.WebviewViewProvider {
  private view?: vscode.WebviewView;
  private stationRequest = 0;
  private picksRequest = 0;
  private stationRefreshRequest = 0;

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
    return uniqueStations(parseStations(stored)).slice(0, MAX_HISTORY_ITEMS);
  }

  private async saveHistory(stations: Station[]) {
    const next = uniqueStations(stations).slice(0, MAX_HISTORY_ITEMS);
    await this.store.update(HISTORY_KEY, next);
    this.post({ type: 'history', list: next });
  }

  private async onMessage(message: unknown) {
    if (!isMessage(message)) {
      this.post({ type: 'error', message: 'Received an invalid player request.' });
      return;
    }

    let request: number | undefined;
    let requestScope: 'stations' | 'picks' | 'refresh' = 'stations';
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
          const list = parseStations(await fetchRadioData(stationQuery(message.tag ? { tag: message.tag } : { name: query })));
          if (request !== this.stationRequest) return;
          const title = message.tag ? `${message.tag[0].toUpperCase()}${message.tag.slice(1)} stations` : `Results for "${query}"`;
          this.post({ type: 'stations', list, title, requestId });
          break;
        }
        case 'browse': {
          request = ++this.stationRequest;
          await this.browse(message.cc ?? '', request, message.requestId ?? 0);
          break;
        }
        case 'picks': {
          requestScope = 'picks';
          request = ++this.picksRequest;
          await this.loadPicks(request, message.requestId ?? 0);
          break;
        }
        case 'refreshStation': {
          requestScope = 'refresh';
          request = ++this.stationRefreshRequest;
          const list = parseStations(await fetchRadioData(stationByUuidQuery(message.stationuuid!)));
          if (request !== this.stationRefreshRequest) return;
          const station = list.find((item) => item.stationuuid === message.stationuuid);
          if (!station) throw new Error('Radio Browser could not refresh this station.');
          this.post({ type: 'stationRefresh', station, requestId: message.requestId });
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
      const latestRequest = requestScope === 'picks'
        ? this.picksRequest
        : requestScope === 'refresh' ? this.stationRefreshRequest : this.stationRequest;
      if (request !== undefined && request !== latestRequest) return;
      const timedOut = e instanceof Error && (e.name === 'TimeoutError' || e.name === 'AbortError');
      this.post({
        type: 'error',
        ...(message.requestId !== undefined ? { requestId: message.requestId } : {}),
        requestType: message.type,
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
    this.post({ type: 'trending', list, title: 'Trending now', requestId });
  }

  private async loadPicks(request: number, requestId: number) {
    const list = parseStations(await fetchRadioData(stationQuery({
      limit: '20', order: 'random', reverse: 'false',
    })));
    if (request !== this.picksRequest) return;
    this.post({ type: 'picks', list, requestId });
  }
}


