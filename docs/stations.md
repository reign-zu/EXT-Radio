# Stations and playback

EXT Radio gets station data from Radio Browser, validates it in the extension
host, and plays the resolved HTTPS stream in a VS Code webview.

## Validation and storage

- Stations need a UUID, non-empty name, and credential-free HTTPS stream URL.
  Optional fallback URLs and artwork use the same HTTPS validation.
- Invalid station entries are ignored; malformed lists produce an error.
  Country codes must be two uppercase letters.
- Favorites and up to 20 recent stations are saved in VS Code global state.
  Replayed stations move to the top of History without duplication.
- Home displays 20 curated genre shortcuts, up to four recent stations, and up
  to 20 random picks. Genre shortcuts search matching Radio Browser tags.

## Playback

- Direct streams use the browser audio element. HLS uses the locally packaged
  hls.js when supported; native HLS is used when available for codec fallback.
- Temporary direct-stream failures retry after 1, 2, and 4 seconds. HLS.js
  makes one network or media recovery attempt. Changing station or stopping
  cancels pending retries.
- When a direct stream URL is unsupported, the player tries its alternate
  validated URL and then refreshes the station once by UUID.
- Previous and Next move through the current Browse, Trending, Favorites, or
  History list. Playback stays at 100%; volume adjustment and seeking are not
  available.
- Station artwork falls back to the station name. The player exposes the
  station name to system media controls.

Some stations may be unavailable because they use HTTP, an unsupported codec,
or a server that blocks playback. HLS may also fail when its stream is offline
or its server blocks cross-origin requests.

## Network and webview security

Radio Browser requests use HTTPS mirrors, reject redirects, time out after 20
seconds, retry once, and cap response bodies at 2 MiB. Search text is limited
to 200 characters and genre tags to 100 characters. Superseded requests are
ignored.

The webview Content Security Policy denies sources by default and permits only
the nonce-authorized script, packaged styles, HTTPS stream and image resources,
and blob media needed by HLS. Station labels and errors are inserted as text.
The extension does not proxy streams or download media.

For module responsibilities and API helpers, see [Architecture](architecture.md).
