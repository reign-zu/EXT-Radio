# Radio station data and playback

The extension discovers stations through the public Radio Browser API and plays
the station's resolved stream URL in the VS Code webview. Favorites and recent
history are saved with VS Code `globalState`.

## Station validation

`src/stations.ts` is the validation boundary for API responses and persisted
favorites:

- A station must have a UUID-shaped identifier, a non-empty name, and a valid
  HTTPS stream URL.
- URLs containing username or password credentials are rejected.
- Optional station artwork is accepted only as a credential-free HTTPS URL no longer than 2,048 characters; invalid or missing artwork uses a station-name placeholder.
- HLS station metadata is preserved and used to select the HLS.js playback path.
- Metadata fields are bounded and normalized before they reach the player.
- Invalid station entries are omitted; a response that is not a list is surfaced
  as an error.
- Country entries require a two-letter uppercase country code and a nonnegative
  station count.

Example:

```ts
const stations = parseStations(await response.json());
```

`isStationUuid(value: unknown)` is the shared UUID format check used at the
webview message boundary and by `parseStation(value: unknown)`. `parseStation`
returns a normalized `Station` or `undefined`; `parseStations(value: unknown)`
validates a list and throws if the response is not an array. `parseCountries`
applies the equivalent list validation for countries.

## Listening history

Selecting a station adds it to the top of History. Re-selecting a station moves
it to the top rather than creating a duplicate. History stores at most 20
validated stations in VS Code `globalState` for the current profile. Use the
remove button on a row to delete one station, or **Delete all** to clear the
list. The history is restored when the webview is reopened.

## Stream retry behavior

When stream startup is rejected for a transient reason or an active stream
reports a media error, the webview retries up to three times after 1, 2, and 4
seconds. The retry status is shown in the player. Unsupported formats are not
retried, and browser autoplay blocks prompt the user to press Play. A new
station selection or Stop cancels a pending retry. If all attempts fail, the
player reports that the stream is unavailable.

Play promises are tied to the active playback request. When changing stations
or stopping, stale requests are ignored; browser `AbortError` interruptions
caused by a new media load are not shown as playback failures.

Only HTTPS streams can be played. Some stations may therefore be absent if
Radio Browser lists an HTTP-only stream for them. HLS streams are played with
the locally packaged, open-source hls.js library when the webview supports Media
Source Extensions. A station can still fail if its stream is offline, uses an
unsupported codec, or its server does not permit cross-origin HLS requests.
The player runs HLS transmuxing on the webview thread and makes one network or
media recovery attempt before showing the HLS error detail. If MSE rejects a
stream codec, the player tries native HLS playback where the webview supports
it; otherwise, it reports that the station codec is unsupported.
For direct streams, if the resolved URL fails with an unsupported-source error,
the player makes one attempt with Radio Browser's original URL when that URL is
also HTTPS and credential-free. This can recover stations with a stale resolved
URL. If both station URLs fail, the extension looks up the station UUID through
its Radio Browser mirrors and tries a changed, validated URL once. This can find
an updated stream entry, but cannot repair an offline station or unsupported
codec.
Favorite stations use a yellow star; the pressed state is also exposed through
the button's accessible label and `aria-pressed` attribute.

## Playback controls

The player provides previous, play/pause, and next controls and plays at full
volume (100%); volume adjustment is currently unavailable. Previous and Next
move through the active Browse, Trending, Favorites, or History list and wrap at either end. Live
radio streams do not support seeking, so the controls omit a seek bar. Stop
playback by selecting the active station in the VS Code status bar.
Search uses the Font Awesome Free solid magnifying glass; Previous, Next,
Play, and Pause use the Font Awesome Free Regular circle-left, circle-right,
circle-play, and circle-pause SVG icons from version 7.3.1. The icons are credited to Fonticons, Inc. and licensed under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); the SVGs are embedded
locally and add no runtime dependency. The Search button shows only its icon and
retains an accessible name and tooltip. All playback controls use the same
app-palette foreground color with transparent backgrounds and consistent hover
and focus feedback.

When Radio Browser provides a valid HTTPS `favicon`, the player displays it
centered below the search and country controls, with softly rounded 3px corners,
followed by the station name and player controls in a simple unboxed player
area. The title stays centered independently of its small red LIVE superscript,
which is shown only during playback. If a station has no usable logo, the artwork area shows the first two
letters of its name. Artwork loads
directly from the station's image host with referrer information disabled; the
webview CSP allows HTTPS image sources for this purpose.

Browse, Trending, Favorites, and History are represented by Font Awesome Free
icons in a bottom navigation bar that stays visible while the station list
scrolls independently. Each icon has an accessible label and tooltip. Home
shows eight common genre shortcuts—Pop, Rock, Jazz, Classical, Electronic,
Country, News, and Talk—as station-card-style tiles, followed by up to four
recently played stations and eight random picks. Selecting a genre loads
stations matching its Radio Browser tag; Shuffle requests a fresh random set.
Genre shortcuts are compact teal-accented text cards without image tiles or
secondary labels. Trending,
Favorites, and History stay in their own tabs.
Trending holds the full popular-station list for the selected country under
the **Trending Now** heading. Trending, search results, and Favorites use the same
two-column card layout with station artwork, title, metadata, and favorite
controls. The Trending Now heading is visible immediately while suggestions load.
History holds up to 20 recently selected stations in a compact list.
Suggestions load automatically when the webview opens and are retried when
Trending is opened with an empty list. Empty lists stay blank while results
load or when there are no matches; request errors remain in the player status
area. Missing or
failed artwork shows a station-name placeholder. The
selected tab is also
identified with `aria-current` for assistive technology. The station list keeps
wheel and touch scrolling while hiding its scrollbar to preserve sidebar space.
The house and history icons use teal, the fire icon uses red, and the star uses
yellow. The active tab uses a subtle surface and teal underline so each icon
color stays visible.
Station rows expose the full station name through a hover tooltip, including
when the visible label is truncated.
The player uses fluid spacing and artwork sizing, and reduces control padding
in very narrow or short webviews so search, playback controls, the station
list, and bottom navigation continue to fit as the sidebar is resized.

Submitting an empty station search loads suggestions for the current country
and opens Trending; Worldwide suggestions are shown when no country is selected.
Selecting Trending shows the existing suggestions without requesting a fresh
list. Changing the country reloads Trending. Browse returns to the existing
search results. Each station-list request has a sequence ID, so late responses
already in transit are ignored after a newer search or browse action begins.
While a non-empty search is pending, the status line below the playback
controls displays `Searching...`. The current station title stays in place;
the status line clears when results arrive or shows the request error.

## Webview design

The webview uses Tailwind CSS utilities generated from `src/webview.ts` by
`npm run tailwind:build`. The stylesheet is emitted to `media/tailwind.css` and
loaded as a local webview resource; no CDN or runtime CSS request is used.

The palette follows a 60-30-10 balance. The canvas, neutral surfaces, text, and
selection colors follow VS Code theme tokens; the teal accent stays consistent
as the app's brand color. Fallback colors are provided for missing theme tokens.

The compact layout hides scrollbar chrome while retaining normal scrolling.
Search and country controls use flat transparent backgrounds with underline
focus indicators rather than inset or raised surfaces.

The compact country control uses a rounded surface, teal globe accent, small
uppercase Country label, and a clear focus treatment. It remains a native select
for keyboard and platform option-menu behavior. Its option list follows VS Code
dropdown colors with readable fallback colors.

## Security boundaries

Radio Browser discovery uses DNS-discovered HTTPS mirrors, with known HTTPS
mirrors as a fallback if DNS discovery fails. Requests reject redirects, use a
20-second abort timeout, and accept at most 2 MiB of response data before JSON
parsing. Search input is limited to 200 characters, genre tags to 100
characters, and country codes to two uppercase letters;
the empty country code represents Worldwide.
Transient network errors, timeouts, HTTP 429 responses, and server errors are
retried once against another mirror after a short delay. Errors from superseded search or browse
requests are ignored so they cannot overwrite the latest result state.
Malformed or oversized responses become visible player errors. Timeouts show a
connection-specific message and ask the user to check the connection and retry.

`isMessage(value: unknown)` validates messages arriving from the webview by
message type: search messages require a bounded query, browse messages accept
only a valid country code, and favorite/play messages must include a station
that is then passed through `parseStation`. Other message types cannot carry
commands or arbitrary request paths.

The webview Content Security Policy denies all sources by default, disallows
objects and frames, permits scripts only with a per-render random nonce, and
permits styles only from the extension's webview resource origin. HTTPS
connections are permitted for selected stream manifests and segments, and
blob media sources are allowed for HLS playback. HLS.js worker usage is disabled
for audio-only playback. The stylesheet and HLS.js bundle are packaged locally.
UI labels and errors are assigned
through `textContent`, not interpreted as HTML. HTTPS does not guarantee that a
third-party stream is trustworthy; the extension does not proxy stream traffic
or send station URLs to its own server. Station names shown in the status bar
are length-limited and cannot inject VS Code codicon markup.
