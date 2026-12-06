# EXT Radio

Bring internet radio into your coding workspace. EXT Radio lets you discover
stations, keep your favorites close, and listen from a compact VS Code sidebar
without leaving your editor.

## Screenshots

<table>
  <tr>
    <td><img src="https://raw.githubusercontent.com/reign-zu/EXT-Radio/dev/media/Home.png" alt="EXT Radio Home" width="260"></td>
    <td><img src="https://raw.githubusercontent.com/reign-zu/EXT-Radio/dev/media/Trending.png" alt="EXT Radio Trending" width="260"></td>
  </tr>
  <tr>
    <td><img src="https://raw.githubusercontent.com/reign-zu/EXT-Radio/dev/media/Favorites.png" alt="EXT Radio Favorites" width="260"></td>
    <td><img src="https://raw.githubusercontent.com/reign-zu/EXT-Radio/dev/media/History.png" alt="EXT Radio History" width="260"></td>
  </tr>
</table>

## Features

- **Find your next station:** Search the Radio Browser catalog, explore Trending suggestions by country, or browse 20 genre shortcuts such as Jazz, Rock, Classical, and Reggae.
- **Start listening faster:** Home keeps up to four recently played stations nearby and offers up to 20 shuffled picks when you want something new.
- **Keep your collection:** Save favorites and revisit up to 20 recently played stations. Your lists are saved with your VS Code profile.
- **Control playback in one place:** Play, pause, or move to the next or previous station in the current list. Stop playback from the VS Code status bar.
- **Built for live radio:** Play secure HTTPS streams, including HLS when supported by the VS Code webview. Temporary stream failures are retried automatically.
- **Fits your workspace:** Browse station artwork cards in horizontal rows with colors that follow your VS Code theme. The current station name is available to system media controls.

Playback runs at full volume. Live streams do not support seeking, and volume adjustment is not currently available.

## Use

Requires VS Code `^1.138.0` and an internet connection.

1. Open the **EXT Radio** activity bar view.
2. Search for a station or choose one from Home, Trending, Favorites, or History.
3. Use the player controls to change stations or pause playback. Use the VS Code status-bar item to stop.

Favorites and history are stored in VS Code global state for the current profile.

## Build and debug

Run `npm install`, then `npm run compile`. Press **F5** to launch the Extension Development Host. Run `npm run lint` for lint checks.

## Data and security

Station discovery uses the public [Radio Browser](https://www.radio-browser.info/) API—no account or API key is required. Only credential-free HTTPS stream and artwork URLs are accepted; HTTP-only stations are omitted. The webview uses a nonce-based Content Security Policy and packaged local CSS and HLS.js assets.


See [Station and playback details](docs/stations.md), [Architecture](docs/architecture.md), and [CHANGELOG](CHANGELOG.md).
