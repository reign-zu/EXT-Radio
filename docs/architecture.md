# Architecture

EXT Radio is a VS Code extension with a sidebar webview. The extension host
handles Radio Browser requests and persistence; the webview renders the player
and plays station streams.

## Modules

- `src/extension.ts` registers the view, stop command, and status item.
- `src/radioView.ts` validates webview messages, coordinates requests, and
  stores favorites and listening history in VS Code global state.
- `src/radioBrowser.ts` discovers HTTPS API mirrors and performs bounded,
  retried requests.
- `src/stations.ts` validates station, country, UUID, and HTTPS URL data.
- `src/webview.ts` builds the UI, renders reusable station cards and
  carousels, and manages playback and retries.
- `src/webview.css` defines responsive layout and theme colors. Tailwind
  generates `media/tailwind.css`; HLS.js is packaged locally.

## Data flow and limits

The webview sends allowlisted messages to the extension host. The host validates
requests and station data before responding or saving it. Stale request IDs
prevent slower responses from replacing newer search or browse results.

`fetchRadioData(path)` accepts a Radio Browser API path, rejects redirects,
times out after 20 seconds, retries once, caps responses at 2 MiB, and returns
untrusted JSON for validation.

`stationQuery(filters)` builds station search URLs with HTTPS and broken-station
filters. `stationByUuidQuery(uuid)` builds the lookup used to refresh a failed
stream URL.

The webview uses a nonce-based Content Security Policy and local scripts and
styles. Dynamic labels use text content rather than HTML. See
[station validation and playback](stations.md) for the security and retry
details.
