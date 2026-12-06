# EXT Radio

Listen to internet radio stations from the VS Code sidebar.

## Screenshots

<table>
  <tr>
    <td><img src="https://raw.githubusercontent.com/reign-zu/EXT-Radio/dev/media/Home.png" alt="EXT Radio Home screen" width="260"></td>
    <td><img src="https://raw.githubusercontent.com/reign-zu/EXT-Radio/dev/media/Trending.png" alt="EXT Radio Trending screen" width="260"></td>
  </tr>
  <tr>
    <td><img src="https://raw.githubusercontent.com/reign-zu/EXT-Radio/dev/media/Favorites.png" alt="EXT Radio Favorites screen" width="260"></td>
    <td><img src="https://raw.githubusercontent.com/reign-zu/EXT-Radio/dev/media/History.png" alt="EXT Radio History screen" width="260"></td>
  </tr>
</table>

## Features

- Home shows 20 popular genre shortcuts, up to four recently played stations, and up to 20 random picks in separate horizontally scrollable rows. Genre order is a curated list, not a weekly ranking. Shuffle loads new picks; Trending, Favorites, and History stay in their own tabs.
- Genre shortcuts use compact, flat station-card-style tiles with a smaller themed initial badge and no external artwork.
- **Trending Now** suggestions and Favorites use station cards with artwork, title, metadata, and favorite controls. History shows up to 20 recently selected stations in a compact list.
- Show the **Trending Now** heading immediately while Trending suggestions load.
- Search stations by name.
- Keep the results area clear while loading and when a list has no results.
- Filter Trending Now suggestions by country using the compact themed country picker; suggestions load when the player opens and retry when Trending is opened with an empty list.
- Choose a station region from the compact themed country control with a native, keyboard-accessible selector.
- Reveal a station’s full name when hovering its list row.
- Play HTTPS radio streams with previous, play/pause, and next controls at full volume; playback is live and cannot seek.
- Use an icon-only Font Awesome Free search button and matching accent-colored playback controls.
- Show only the current station name in the system media title while playing.
- Keep playback controls visually neutral with consistent hover and focus feedback.
- Show a centered station logo when Radio Browser provides a valid HTTPS favicon.
- Show a station-name placeholder when no valid station logo is available.
- Play HLS stations through the local hls.js player when supported by the VS Code webview and stream server.
- Keep the station title centered independently of its small red LIVE superscript.
- Show a visible Searching state below the player controls while a station search is in progress.
- VS Code theme-matched backgrounds and foregrounds with a consistent teal accent, using a 60-30-10 balance of canvas, surfaces, and accent.
- Compact, flat controls with scrollbar-free but scrollable station lists and Home carousels.
- Responsive spacing and artwork sizing for narrow and short sidebar sizes.
- Uses a 3px outer inset so controls and horizontal carousels have a small gap from the sidebar edge.
- Country selector follows VS Code dropdown colors for readable options.
- Save favorites across VS Code sessions.
- Highlight saved favorites with a yellow star.
- Retry interrupted streams up to three times with increasing delays.
- Ignore interrupted/stale browser play requests when switching stations.
- Stop playback from the VS Code status-bar item.
- Switch between Browse, Trending, Favorites, and History using the bottom navigation, which stays visible while the station list scrolls.
- Use teal house and history, red fire, and yellow outlined star icons for the navigation tabs.
- Remove stations individually from History or delete the entire history list.

Station discovery is provided by the public [Radio Browser](https://www.radio-browser.info/) API. Only HTTPS streams are accepted; stations offering only HTTP are omitted to avoid insecure media and mixed-content playback.

YouTube playback is not implemented. This extension does not download media.

## Requirements

- VS Code ^1.138.0
- Internet connection


## Development

Press **F5** to launch the Extension Development Host. The prelaunch task runs
`npm.cmd run compile` before starting the host; run the optional **npm: watch**
task manually when you want continuous compilation while editing. The launch
configuration launches the development extension from the workspace without
disabling extensions in the host.

## Usage

1. Open the **EXT Radio** activity bar view.
2. On Home, resume recent stations, play a quick pick or favorite, or search by name. Select Trending to see the full popular list for the selected country; changing the country refreshes it.
3. Select a station to start playback. Use play/pause and volume controls; seeking is unavailable for live radio.
4. Select the star to add or remove a station from **Favorites**.
5. Use **Stop** or the status-bar item to end playback.

Favorites and the 20 most recently selected stations are stored in VS Code global state on the current profile.

The webview's Tailwind stylesheet and HLS player are packaged locally during
`npm run compile`; they do not load scripts or CSS from a CDN. See
[docs/stations.md](docs/stations.md) for station validation, playback details,
and security boundaries, and [docs/architecture.md](docs/architecture.md) for
the source module responsibilities and helper APIs. Playback teardown is
shared between station changes and Stop so pending callbacks cannot restart
an old stream.

Station UUID checks are shared between incoming webview requests and API or
stored station data. Reusable Home section builders keep the genre, recent, and
random-pick cards consistent; see [docs/architecture.md](docs/architecture.md).

## Security

- Radio Browser requests discover HTTPS mirrors through DNS, reject redirects,
  time out after 20 seconds, retry once on another mirror, and cap response bodies
  at 2 MiB. Failed stations are refreshed by UUID once to look for an updated
  stream URL.
- The webview runs with a nonce-based Content Security Policy, loads only its
  packaged stylesheet, and accepts only validated extension messages.
- Station URLs are normalized HTTPS URLs without embedded credentials; HTTP
  streams are rejected. Station names and metadata are inserted as text.
- Favorites are revalidated when loaded from VS Code global state.

See [docs/stations.md](docs/stations.md#security-boundaries) for the validation
details and limits.
