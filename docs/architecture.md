# EXT Radio source layout

The extension separates VS Code activation, Radio Browser access, view state,
webview UI, and station validation into focused modules.

## Modules

- `src/extension.ts` registers the activity-bar webview, stop command, and
  status-bar item. Keep this module limited to extension activation.
- `src/radioBrowser.ts` builds station-search URLs and performs bounded,
  retried HTTPS requests to the fixed Radio Browser origin.
- `src/radioView.ts` implements the webview provider, validates messages,
  manages favorites and the 20-entry history in VS Code global state, and
  coordinates browse/search responses.
- `src/webview.ts` builds the HTML and client-side UI. It owns player controls,
  station cards, navigation, loading states, and playback retries. Shared
  playback cleanup invalidates pending callbacks when a station changes.
- `src/stations.ts` validates and normalizes station and country data before
  it reaches storage or the player.
- `src/webview.css` contains responsive layout rules and the shared palette;
  Tailwind utilities are generated into `media/tailwind.css` during compile.

## Radio Browser API helpers

`fetchRadioData(path: string): Promise<unknown>` accepts a path relative to the
fixed API origin. It rejects redirects, times out after 20 seconds, retries
transient network/server failures once, caps response bodies at 2 MiB, and
returns parsed JSON as `unknown` for validation by `src/stations.ts`.

`stationQuery(filters: Record<string, string>): string` creates the station
search path with the extension's common limit, HTTPS, and sorting parameters.

Example:

```ts
const raw = await fetchRadioData(stationQuery({ name: query }));
const stations = parseStations(raw);
```

## Webview construction

`getHtml(nonce, stylesheet, hlsScript, cspSource)` receives the per-render CSP
nonce and VS Code webview resource URIs. It returns the self-contained webview
HTML. Scripts use the nonce and styles load from the packaged local stylesheet.

`RadioView(store, status, extensionUri)` receives VS Code global state, the
status-bar item, and the extension URI. VS Code invokes `resolveWebviewView`
when the sidebar view is opened; the contributed stop command calls `stop()`.
