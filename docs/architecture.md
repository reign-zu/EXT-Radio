# EXT Radio source layout

The extension separates VS Code activation, Radio Browser access, view state,
webview UI, and station validation into focused modules.

## Modules

- `media/ext-radio-icon.png` is the packaged Marketplace/VSIX extension icon;
  `media/ext-radio-icon.svg` is its editable vector source. The four screenshots
  in `media/` are the README previews for Home, Trending, Favorites, and History.
  README image URLs point to the public `dev` branch because Marketplace details
  render remote images rather than files inside the installed VSIX.

- `src/extension.ts` registers the activity-bar webview, stop command, and
  status-bar item. Keep this module limited to extension activation.
- `src/radioBrowser.ts` builds station-search URLs and performs bounded,
  retried HTTPS requests across the Radio Browser mirror list.
- `src/radioView.ts` implements the webview provider, validates messages,
  manages favorites and the 20-entry history in VS Code global state, and
  coordinates browse/search responses. Message validation uses its type
  switch as the single allowlist, and history uses one UUID-based deduper for
  both loading and saving.
- `src/webview.ts` builds the HTML and client-side UI. It owns player controls,
  station cards, navigation, loading states, and playback retries. Shared
  playback cleanup invalidates pending callbacks when a station changes.
- `src/stations.ts` validates and normalizes station and country data before
  it reaches storage or the player. `isStationUuid` provides the shared UUID
  check used by both message validation and station parsing.
- `src/webview.css` contains responsive layout rules and the shared palette;
  Tailwind utilities are generated into `media/tailwind.css` during compile.

## Radio Browser API helpers

`fetchRadioData(path: string): Promise<unknown>` accepts a path relative to
Radio Browser mirrors discovered through DNS, with known HTTPS mirrors as a
discovery fallback. It rejects redirects, times out after 20 seconds, retries
transient network/server failures once on another mirror, caps response bodies
at 2 MiB, and returns parsed JSON as `unknown` for validation by
`src/stations.ts`.

`stationQuery(filters: Record<string, string>): string` creates the station
search path with the extension's common limit, HTTPS, and sorting parameters.
`stationByUuidQuery(stationuuid: string): string` creates a UUID lookup path
used to refresh failed station URLs.

The webview reuses `createSectionHeading` and `createStationCarousel` for Home
sections. Genre, recent, and pick rows scroll horizontally and preserve the
shared station-card layout. Carousel scrolling remains available without
visible scrollbar chrome. The compact country selector uses the VS Code
dropdown theme. Compact genre tiles use a flat surface, smaller themed initial badge, and title
without external artwork, outlined borders, or extra arrow decoration; each tile
remains the browse action.
The Home genre shortcut list is a curated set of 20 common radio categories;
Radio Browser does not provide weekly genre trend rankings.
The webview replaces VS Code's default body padding with a 3px outer inset,
stretches control sections across the available width, and removes extra
horizontal carousel padding so Home cards line up with the controls.
The document and list are constrained to the webview viewport width to avoid
an unused horizontal gutter caused by overflow.
During playback it sets the browser media-session title and document title to
the station name so system media controls do not show the active editor filename.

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
