export function getHtml(nonce: string, stylesheet: string, hlsScript: string, cspSource: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>EXT Radio</title>
<meta http-equiv="Content-Security-Policy"
  content="default-src 'none'; base-uri 'none'; object-src 'none'; frame-src 'none'; style-src ${cspSource}; script-src 'nonce-${nonce}'; connect-src https:; img-src https:; media-src https: blob:;">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<!-- Font Awesome Free icons by Fonticons, Inc., licensed CC BY 4.0. -->
<link rel="stylesheet" href="${stylesheet}">
</head>
<body class="m-0 h-screen overflow-hidden bg-radio-canvas font-sans text-radio-text">
  <main id="playerLayout" class="box-border flex h-full min-h-0 flex-col gap-2 overflow-hidden p-2">
    <header class="flex shrink-0 items-center justify-between gap-3">
      <div class="min-w-0">
        <p class="m-0 mb-1 text-[10px] font-semibold tracking-[0.2em] text-radio-muted">EXT Radio</p>
      </div>
    </header>

    <section class="shrink-0 space-y-1.5">
      <div id="searchControls" class="flex min-w-0 gap-2">
        <input id="q" type="text" maxlength="200" placeholder="Search stations..."
          class="min-w-0 flex-1 rounded-none border-0 border-b border-radio-border bg-transparent px-2 py-1.5 font-sans text-sm text-radio-text placeholder:text-radio-muted focus:border-radio-accent focus:outline-none">
        <button class="flex cursor-pointer items-center justify-center rounded-md border-0 bg-radio-accent p-2 text-radio-accent-foreground transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-radio-accent" id="go" type="button" title="Search stations" aria-label="Search stations"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 512 512"><path fill="currentColor" d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 21.3-45.3 0L330.7 376C296.3 401.1 253.9 416 208 416 93.1 416 0 322.9 0 208S93.1 0 208 0 416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 0 0 0 288z"></path></svg></button>
      </div>
      <div id="countryControl" class="flex min-w-0 items-center gap-2 rounded-md border border-radio-border bg-radio-surface px-2 py-1.5 transition hover:border-radio-accent/60 focus-within:border-radio-accent focus-within:ring-1 focus-within:ring-radio-accent">
        <svg class="shrink-0 text-radio-accent" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
        <div class="min-w-0 flex-1">
          <label for="country" class="block text-[8px] font-semibold uppercase leading-tight tracking-[0.16em] text-radio-muted">Country</label>
          <select id="country" aria-label="Filter trending stations by country" class="w-full appearance-none border-0 bg-transparent p-0 font-sans text-[13px] font-medium leading-tight text-radio-dropdown-text focus:outline-none">
            <option value="">Worldwide</option>
          </select>
        </div>
        <svg class="pointer-events-none shrink-0 text-radio-muted" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"></path></svg>
      </div>
    </section>

    <section id="playerControls" class="shrink-0">
      <div id="stationArtwork" class="hidden mx-auto flex h-24 w-24 items-center justify-center overflow-hidden rounded-[3px] bg-radio-surface text-2xl font-semibold text-radio-muted">
        <img id="stationImage" class="hidden h-full w-full object-contain" alt="" loading="eager" decoding="async" referrerpolicy="no-referrer">
        <span id="stationPlaceholder" class="hidden" aria-hidden="true"></span>
      </div>
      <div class="grid w-full min-w-0 shrink-0 grid-cols-[1fr_auto_1fr] items-start">
        <div id="now" class="col-start-2 max-w-full truncate text-center text-sm font-semibold" aria-live="polite"></div>
        <sup id="liveBadge" class="col-start-3 ml-1 hidden text-[9px] font-bold leading-none text-red-500">LIVE</sup>
      </div>
      <div class="flex items-center justify-center gap-2">
        <button class="flex cursor-pointer items-center justify-center rounded-md border-0 bg-transparent px-2 py-1.5 text-radio-text transition hover:bg-radio-hover focus:outline-none focus:ring-2 focus:ring-radio-accent disabled:cursor-not-allowed disabled:opacity-50" id="previous" type="button" title="Previous station" aria-label="Previous station" disabled><svg aria-hidden="true" width="20" height="20" viewBox="0 0 512 512"><path fill="currentColor" d="M48 256a208 208 0 1 1 416 0 208 208 0 1 1 -416 0zm464 0a256 256 0 1 0 -512 0 256 256 0 1 0 512 0zM124.7 244.7c-6.2 6.2-6.2 16.4 0 22.6l104 104c4.6 4.6 11.5 5.9 17.4 3.5s9.9-8.3 9.9-14.8l0-72 104 0c13.3 0 24-10.7 24-24l0-16c0-13.3-10.7-24-24-24l-104 0 0-72c0-6.5-3.9-12.3-9.9-14.8s-12.9-1.1-17.4 3.5l-104 104z"></path></svg></button>
        <button class="flex cursor-pointer items-center justify-center rounded-md border-0 bg-transparent px-2 py-1.5 text-radio-text transition hover:bg-radio-hover focus:outline-none focus:ring-2 focus:ring-radio-accent disabled:cursor-not-allowed disabled:opacity-50" id="playPause" title="Play" aria-label="Play" disabled></button>
        <button class="flex cursor-pointer items-center justify-center rounded-md border-0 bg-transparent px-2 py-1.5 text-radio-text transition hover:bg-radio-hover focus:outline-none focus:ring-2 focus:ring-radio-accent disabled:cursor-not-allowed disabled:opacity-50" id="next" type="button" title="Next station" aria-label="Next station" disabled><svg aria-hidden="true" width="20" height="20" viewBox="0 0 512 512"><path fill="currentColor" d="M464 256a208 208 0 1 1 -416 0 208 208 0 1 1 416 0zM0 256a256 256 0 1 0 512 0 256 256 0 0 0 -512 0zm387.3 11.3c6.2-6.2 6.2-16.4 0-22.6l-104-104c-4.6-4.6-11.5-5.9-17.4-3.5S256 145.5 256 152l0 72-104 0c-13.3 0-24 10.7-24 24l0 16c0 13.3 10.7 24 24 24l104 0 0 72c0 6.5 3.9 12.3 9.9 14.8s12.9 1.1 17.4-3.5l104-104z"></path></svg></button>
      </div>
      <div id="status" class="min-h-4 text-center text-xs text-radio-muted" aria-live="polite"></div>
    </section>

    <section class="flex min-h-0 flex-1 flex-col">
      <div class="flex shrink-0 items-center justify-between gap-2 px-1 pb-2">
        <h2 id="title" class="m-0 min-w-0 truncate text-xs font-semibold uppercase tracking-wider text-radio-muted"></h2>
        <button id="clearHistoryButton" class="hidden shrink-0 cursor-pointer rounded-md border-0 bg-transparent px-2 py-1 font-sans text-xs text-radio-muted transition hover:bg-radio-hover hover:text-radio-text focus:outline-none focus:ring-2 focus:ring-radio-accent disabled:cursor-not-allowed disabled:opacity-50" type="button" title="Delete all history" aria-label="Delete all history">Delete all</button>
      </div>
      <div id="list" class="min-h-0 flex-1 space-y-1 overflow-y-auto"></div>
    </section>
    <nav class="flex shrink-0 gap-2 border-t border-radio-border pt-2" aria-label="Station lists">
      <button class="flex flex-1 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent px-2 py-2 font-sans text-xs font-medium text-radio-muted transition hover:bg-radio-hover hover:text-radio-text focus:outline-none focus:ring-2 focus:ring-radio-accent" id="tabBrowse" type="button" title="Browse home" aria-label="Browse home"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 512 512"><path fill="currentColor" d="M240 6.1c9.1-8.2 22.9-8.2 32 0l232 208c9.9 8.8 10.7 24 1.8 33.9s-24 10.7-33.9 1.8l-8-7.2 0 205.3c0 35.3-28.7 64-64 64l-288 0c-35.3 0-64-28.7-64-64l0-205.3-8 7.2c-9.9 8.8-25 8-33.9-1.8s-8-25 1.8-33.9L240 6.1zm16 50.1L96 199.7 96 448c0 8.8 7.2 16 16 16l48 0 0-104c0-39.8 32.2-72 72-72l48 0c39.8 0 72 32.2 72 72l0 104 48 0c8.8 0 16-7.2 16-16l0-248.3-160-143.4zM208 464l96 0 0-104c0-13.3-10.7-24-24-24l-48 0c-13.3 0-24 10.7-24 24l0 104z"></path></svg></button>
      <button class="flex flex-1 cursor-pointer items-center justify-center rounded-md border-0 bg-radio-accent px-2 py-2 font-sans text-xs font-semibold text-radio-accent-foreground focus:outline-none focus:ring-2 focus:ring-radio-accent" id="tabTrending" type="button" title="Trending" aria-label="Trending" aria-current="page"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 448 512"><path fill="currentColor" d="M159.3 5.4c7.8-7.3 19.9-7.2 27.7 .1c27.6 25.9 53.5 53.8 77.7 84c11-14.4 23.5-30.1 37-42.9c7.9-7.4 20.1-7.4 28 .1c34.6 33 63.9 76.6 84.5 118c20.3 40.8 33.8 82.5 33.8 111.9C448 404.2 348.2 512 224 512C98.4 512 0 404.1 0 276.5c0-38.4 17.8-85.3 45.4-131.7C73.3 97.7 112.7 48.6 159.3 5.4zM225.7 416c25.3 0 47.7-7 68.8-21c42.1-29.4 53.4-88.2 28.1-134.4c-4.5-9-16-9.6-22.5-2l-25.2 29.3c-6.6 7.6-18.5 7.4-24.7-.5c-16.5-21-46-58.5-62.8-79.8c-6.3-8-18.3-8.1-24.7-.1c-33.8 42.5-50.8 69.3-50.8 99.4C112 375.4 162.6 416 225.7 416z"></path></svg></button>
      <button class="flex flex-1 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent px-2 py-2 font-sans text-xs font-medium text-radio-muted transition hover:bg-radio-hover hover:text-radio-text focus:outline-none focus:ring-2 focus:ring-radio-accent" id="tabFav" type="button" title="Favorites" aria-label="Favorites"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 576 512"><path fill="currentColor" d="M288.1-32c9 0 17.3 5.1 21.4 13.1L383 125.3 542.9 150.7c8.9 1.4 16.3 7.7 19.1 16.3s.5 18-5.8 24.4L441.7 305.9 467 465.8c1.4 8.9-2.3 17.9-9.6 23.2s-17 6.1-25 2L288.1 417.6 143.8 491c-8 4.1-17.7 3.3-25-2s-11-14.2-9.6-23.2L134.4 305.9 20 191.4c-6.4-6.4-8.6-15.8-5.8-24.4s10.1-14.9 19.1-16.3l159.9-25.4 73.6-144.2c4.1-8 12.4-13.1 21.4-13.1zm0 76.8L230.3 158c-3.5 6.8-10 11.6-17.6 12.8l-125.5 20 89.8 89.9c5.4 5.4 7.9 13.1 6.7 20.7l-19.8 125.5 113.3-57.6c6.8-3.5 14.9-3.5 21.8 0l113.3 57.6-19.8-125.5c-1.2-7.6 1.3-15.3 6.7-20.7l89.8-89.9-125.5-20c-7.6-1.2-14.1-6-17.6-12.8L288.1 44.8z"></path></svg></button>
      <button class="flex flex-1 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent px-2 py-2 font-sans text-xs font-medium text-radio-muted transition hover:bg-radio-hover hover:text-radio-text focus:outline-none focus:ring-2 focus:ring-radio-accent" id="tabHistory" type="button" title="History" aria-label="History"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 512 512"><path fill="currentColor" d="M75 75L41 41C25.9 25.9 0 36.6 0 57.9L0 168c0 13.3 10.7 24 24 24l110.1 0c21.4 0 32.1-25.9 17-41l-30.8-30.8C155 85.5 203 64 256 64c106 0 192 86 192 192s-86 192-192 192c-40.8 0-78.6-12.7-109.7-34.4c-14.5-10.1-34.4-6.6-44.6 7.9s-6.6 34.4 7.9 44.6C151.2 495 201.7 512 256 512c141.4 0 256-114.6 256-256S397.4 0 256 0C185.3 0 121.3 28.7 75 75zm181 53c-13.3 0-24 10.7-24 24l0 104c0 6.4 2.5 12.5 7 17l72 72c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-65-65 0-94.1c0-13.3-10.7-24-24-24z"></path></svg></button>
    </nav>
  </main>
  <audio id="audio" class="hidden"></audio>

<script nonce="${nonce}" src="${hlsScript}"></script>
<script nonce="${nonce}">
  const vscode = acquireVsCodeApi();
  const $ = function (id) { return document.getElementById(id); };
  const audio = $('audio');
  audio.volume = 1;
  const HlsPlayer = window.Hls;
  const icons = {
    play: '<svg aria-hidden="true" width="28" height="28" viewBox="0 0 512 512"><path fill="currentColor" d="M256 48a208 208 0 1 1 0 416 208 208 0 1 1 0-416zm0 464a256 256 0 1 0 0-512 256 256 0 0 0 0 512zM212.5 147.5c-7.4-4.5-16.7-4.7-24.3-.5S176 159.3 176 168l0 176c0 8.7 4.7 16.7 12.3 20.9s16.8 4.1 24.3-.5l144-88c7.1-4.4 11.5-12.1 11.5-20.5s-4.4-16.1-11.5-20.5l-144-88zM298 256l-74 45.2 0-90.4 74 45.2z"></path></svg>',
    pause: '<svg aria-hidden="true" width="28" height="28" viewBox="0 0 512 512"><path fill="currentColor" d="M256 48a208 208 0 1 1 0 416 208 208 0 1 1 0-416zm0 464a256 256 0 1 0 0-512 256 256 0 0 0 0 512zM224 184c0-13.3-10.7-24-24-24s-24 10.7-24 24l0 144c0 13.3 10.7 24 24 24s24-10.7 24-24l0-144zm112 0c0-13.3-10.7-24-24-24s-24 10.7-24 24l0 144c0 13.3 10.7 24 24 24s24-10.7 24-24l0-144z"></path></svg>',
  };
  $('playPause').innerHTML = icons.play;
  let stations = [];
  let trendingStations = [];
  let homePicks = [];
  let favs = [];
  let history = [];
  let listRequestId = 0;
  let picksRequestId = 0;
  let tab = 'browse';
  let browseTitle = 'Start listening';
  let trendingTitle = 'Trending now';
  $('title').textContent = browseTitle;
  let showingSearchResults = false;
  let trendingLoading = false;
  let picksLoading = false;
  let current = null;
  let sourceUrls = [];
  let sourceUrlIndex = 0;
  let sourceFallbackPending = false;
  let refreshAttemptedFor = null;
  let stationRefreshRequestId = 0;
  let artworkRequest = 0;
  let hlsPlayer = null;
  let hlsRecoveryAttempts = 0;
  let retryTimer = null;
  let retryCount = 0;
  let playbackRequest = 0;
  const maxRetries = 3;
  const TAB_BUTTONS = { browse: 'tabBrowse', trending: 'tabTrending', fav: 'tabFav', history: 'tabHistory' };
  const ACTIVE_TAB_CLASS = 'flex flex-1 cursor-pointer items-center justify-center rounded-md border-0 bg-radio-accent px-2 py-2 font-sans text-xs font-semibold text-radio-accent-foreground focus:outline-none focus:ring-2 focus:ring-radio-accent';
  const INACTIVE_TAB_CLASS = 'flex flex-1 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent px-2 py-2 font-sans text-xs font-medium text-radio-muted transition hover:bg-radio-hover hover:text-radio-text focus:outline-none focus:ring-2 focus:ring-radio-accent';
  const genres = [
    'Pop', 'Rock', 'Jazz', 'Classical', 'Electronic', 'Country', 'News', 'Talk',
    'Hip-Hop', 'R&B', 'Dance', 'Reggae', 'Blues', 'Metal', 'Folk', 'Gospel',
    'Latin', 'Oldies', 'Ambient', 'Sports',
  ];
 
  function setStatus(t) { $('status').textContent = t; }

  function setMediaTitle(title) {
    document.title = title || 'EXT Radio';
    if ('mediaSession' in navigator && typeof MediaMetadata !== 'undefined') {
      navigator.mediaSession.metadata = title ? new MediaMetadata({ title: title }) : null;
    }
  }

  function setStationArtwork(station) {
    const image = $('stationImage');
    const artwork = $('stationArtwork');
    const placeholder = $('stationPlaceholder');
    const request = ++artworkRequest;
    image.onload = function () {
      if (request !== artworkRequest) { return; }
      image.classList.remove('hidden');
      placeholder.classList.add('hidden');
    };
    image.onerror = function () {
      if (request !== artworkRequest) { return; }
      image.classList.add('hidden');
      placeholder.classList.remove('hidden');
    };
    if (!station) {
      image.removeAttribute('src');
      image.alt = '';
      image.classList.add('hidden');
      placeholder.textContent = '';
      placeholder.classList.add('hidden');
      artwork.classList.add('hidden');
      return;
    }
    artwork.classList.remove('hidden');
    placeholder.textContent = station.name.trim().slice(0, 2).toUpperCase();
    placeholder.classList.remove('hidden');
    image.classList.add('hidden');
    if (!station.favicon) {
      image.removeAttribute('src');
      image.alt = '';
      return;
    }
    image.alt = station.name + ' logo';
    image.src = station.favicon;
  }

  function clearHls() {
    if (hlsPlayer) {
      hlsPlayer.destroy();
      hlsPlayer = null;
    }
  }

  function updatePlayPause() {
    const button = $('playPause');
    const paused = audio.paused;
    button.innerHTML = paused ? icons.play : icons.pause;
    button.title = paused ? 'Play' : 'Pause';
    button.setAttribute('aria-label', button.title);
    button.disabled = !current;
  }

  function activeStations() {
    if (tab === 'fav') { return favs; }
    if (tab === 'history') { return history; }
    if (tab === 'trending' || (tab === 'browse' && !showingSearchResults)) { return trendingStations; }
    return stations;
  }

  function stationMetadata(station) {
    return [station.country, station.bitrate ? station.bitrate + 'kbps' : ''].filter(Boolean).join(' - ');
  }

  function isHlsStation(station) {
    return station.hls === true || /\.m3u8(?:$|[?#])/i.test(station.url_resolved);
  }

  function updateTrackButtons() {
    const list = activeStations();
    $('previous').disabled = list.length === 0;
    $('next').disabled = list.length === 0;
  }

  function changeStation(direction) {
    const list = activeStations();
    if (!list.length) { return; }
    const currentIndex = current
      ? list.findIndex(function (station) { return station.stationuuid === current.stationuuid; })
      : -1;
    const nextIndex = currentIndex < 0
      ? (direction > 0 ? 0 : list.length - 1)
      : (currentIndex + direction + list.length) % list.length;
    play(list[nextIndex]);
  }

  function clearRetry() {
    if (retryTimer !== null) {
      clearTimeout(retryTimer);
      retryTimer = null;
    }
  }

  // Invalidate pending play callbacks before switching or stopping a stream.
  function resetPlayback() {
    clearRetry();
    clearHls();
    playbackRequest += 1;
    sourceFallbackPending = false;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
  }

  function tryAlternateSource() {
    if (sourceFallbackPending || !current || isHlsStation(current) || sourceUrlIndex + 1 >= sourceUrls.length) {
      return false;
    }
    sourceFallbackPending = true;
    sourceUrlIndex += 1;
    setStatus('Trying the station alternate stream URL...');
    audio.src = sourceUrls[sourceUrlIndex];
    audio.load();
    startPlayback();
    return true;
  }

  function showUnsupportedStreamError() {
    sourceFallbackPending = false;
    if (current && refreshAttemptedFor !== current.stationuuid) {
      refreshAttemptedFor = current.stationuuid;
      stationRefreshRequestId += 1;
      setStatus('Checking Radio Browser for an updated stream URL...');
      vscode.postMessage({
        type: 'refreshStation',
        stationuuid: current.stationuuid,
        requestId: stationRefreshRequestId,
      });
      return;
    }
    setStatus('This station uses an unsupported audio format or its stream is unavailable. Try another station.');
    updatePlayPause();
  }

  function startPlayback() {
    if (!current) { return; }
    const request = ++playbackRequest;
    audio.play().then(function () {
      if (request === playbackRequest) { updatePlayPause(); }
    }).catch(function (e) {
      if (request !== playbackRequest || !current || (e && e.name === 'AbortError')) { return; }
      if (e && e.name === 'NotSupportedError') {
        if (!tryAlternateSource()) { showUnsupportedStreamError(); }
      } else if (e && e.name === 'NotAllowedError') {
        setStatus('Playback was blocked. Press Play to try this station again.');
      } else {
        schedulePlaybackRetry('Could not start the stream');
      }
      updatePlayPause();
    });
  }

  function schedulePlaybackRetry(reason) {
    if (retryTimer !== null) { return; }
    if (retryCount >= maxRetries) {
      setStatus('Stream unavailable after 3 attempts. Choose another station or try again later.');
      return;
    }
    const delay = Math.pow(2, retryCount) * 1000;
    const station = current;
    const request = playbackRequest;
    retryCount += 1;
    setStatus(reason + '. Retrying (' + retryCount + '/' + maxRetries + ')...');
    clearRetry();
    retryTimer = setTimeout(function () {
      retryTimer = null;
      if (current !== station || playbackRequest !== request) { return; }
      audio.load();
      startPlayback();
    }, delay);
  }

  function createFavoriteButton(station, stationName, placementClass) {
    const isFavorite = favs.some(function (favorite) { return favorite.stationuuid === station.stationuuid; });
    const star = document.createElement('button');
    star.className = 'cursor-pointer rounded-md border-0 bg-transparent px-2 py-1 font-sans text-lg transition focus:outline-none focus:ring-2 focus:ring-radio-accent ' +
      (isFavorite ? 'text-yellow-400' : 'text-radio-muted hover:text-radio-accent') +
      (placementClass ? ' ' + placementClass : '');
    star.type = 'button';
    star.title = isFavorite ? 'Remove favorite' : 'Add favorite';
    star.setAttribute('aria-label', (isFavorite ? 'Remove ' : 'Add ') + stationName + ' ' + (isFavorite ? 'from' : 'to') + ' favorites');
    star.setAttribute('aria-pressed', String(isFavorite));
    star.textContent = isFavorite ? '\u2605' : '\u2606';
    star.onclick = function (event) {
      event.stopPropagation();
      vscode.postMessage({ type: 'toggleFav', station: station });
    };
    return star;
  }

  function createStationCard(station) {
    const stationName = station.name.trim() || 'Unnamed';
    const card = document.createElement('div');
    card.className = 'group relative flex min-w-0 cursor-pointer flex-col items-center gap-1 rounded-md border border-radio-border bg-radio-surface p-2 text-center transition hover:bg-radio-hover focus:outline-none focus:ring-2 focus:ring-radio-accent' +
      (current && current.stationuuid === station.stationuuid ? ' border-radio-accent bg-radio-selected' : '');
    card.title = stationName;
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', 'Play ' + stationName);

    const artwork = document.createElement('div');
    artwork.className = 'flex h-16 w-16 items-center justify-center overflow-hidden rounded-md bg-radio-canvas text-sm font-semibold text-radio-muted';
    const placeholder = document.createElement('span');
    placeholder.textContent = stationName.slice(0, 2).toUpperCase();
    placeholder.className = station.favicon ? 'hidden' : '';
    artwork.appendChild(placeholder);
    if (station.favicon) {
      const image = document.createElement('img');
      image.className = 'h-full w-full object-contain';
      image.src = station.favicon;
      image.alt = stationName + ' logo';
      image.loading = 'lazy';
      image.decoding = 'async';
      image.referrerPolicy = 'no-referrer';
      image.onerror = function () {
        image.remove();
        placeholder.classList.remove('hidden');
      };
      artwork.appendChild(image);
    }

    const name = document.createElement('div');
    name.className = 'w-full truncate text-sm font-semibold';
    name.textContent = stationName;
    const meta = document.createElement('div');
    meta.className = 'w-full truncate text-xs text-radio-muted';
    meta.textContent = stationMetadata(station);
    card.append(artwork, name, meta, createFavoriteButton(station, stationName, 'absolute right-1 top-1'));
    card.onclick = function () { play(station); };
    card.onkeydown = function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        play(station);
      }
    };
    return card;
  }

  function renderHome(list) {
    renderGenreSection(list);
    renderStationSection(list, 'Recently played', history.slice(0, 4));

    const section = document.createElement('section');
    section.className = 'space-y-3';
    const header = document.createElement('div');
    header.className = 'flex items-center justify-between gap-2 px-1';
    const heading = document.createElement('h3');
    heading.className = 'm-0 text-xs font-semibold uppercase tracking-wider text-radio-muted';
    heading.textContent = 'Our picks';
    const shuffle = document.createElement('button');
    shuffle.className = 'cursor-pointer rounded-md border-0 bg-transparent px-2 py-1 font-sans text-xs text-radio-accent transition hover:bg-radio-hover focus:outline-none focus:ring-2 focus:ring-radio-accent disabled:cursor-wait disabled:opacity-50';
    shuffle.type = 'button';
    shuffle.textContent = 'Shuffle';
    shuffle.title = 'Load a new random selection';
    shuffle.setAttribute('aria-label', 'Shuffle random station picks');
    shuffle.disabled = picksLoading;
    shuffle.onclick = requestHomePicks;
    header.append(heading, shuffle);
    section.append(header, createStationCarousel(homePicks, 'Our picks'));
    list.appendChild(section);
  }

  function createSectionHeading(title) {
    const heading = document.createElement('h3');
    heading.className = 'm-0 px-1 text-xs font-semibold uppercase tracking-wider text-radio-muted';
    heading.textContent = title;
    return heading;
  }

  function createStationCarousel(stations, label) {
    const row = document.createElement('div');
    row.className = 'home-carousel home-station-carousel';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', label);
    stations.forEach(function (station) {
      const card = createStationCard(station);
      card.classList.add('home-carousel-card');
      row.appendChild(card);
    });
    return row;
  }

  function renderGenreSection(list) {
    const section = document.createElement('section');
    section.className = 'space-y-3';
    const heading = createSectionHeading('Browse by genre');
    const cards = document.createElement('div');
    cards.className = 'home-carousel home-genre-carousel';
    cards.setAttribute('role', 'group');
    cards.setAttribute('aria-label', 'Browse by genre');
    genres.forEach(function (genre) {
      const card = createGenreCard(genre);
      card.classList.add('home-carousel-card');
      cards.appendChild(card);
    });
    section.append(heading, cards);
    list.appendChild(section);
  }

  function createGenreCard(genre) {
    const card = document.createElement('button');
    card.className = 'group flex min-h-8 w-full min-w-0 cursor-pointer items-center gap-2 rounded-md border-0 bg-radio-surface px-3 py-1 text-left font-sans transition hover:bg-radio-hover focus:outline-none focus:ring-2 focus:ring-radio-accent';
    card.type = 'button';
    card.title = 'Browse ' + genre + ' stations';
    card.setAttribute('aria-label', card.title);

    const accent = document.createElement('span');
    accent.className = 'flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-radio-canvas text-xs font-bold text-radio-accent';
    accent.setAttribute('aria-hidden', 'true');
    accent.textContent = genre.charAt(0).toUpperCase();
    const name = document.createElement('span');
    name.className = 'min-w-0 flex-1 truncate text-sm font-semibold text-radio-text';
    name.textContent = genre;
    card.append(accent, name);
    card.onclick = function () { searchGenre(genre); };
    return card;
  }

  function renderStationSection(list, title, stations) {
    if (!stations.length) { return; }
    const section = document.createElement('section');
    section.className = 'space-y-3';
    section.append(createSectionHeading(title), createStationCarousel(stations, title));
    list.appendChild(section);
  }

  function searchGenre(genre) {
    showingSearchResults = true;
    trendingLoading = false;
    stations = [];
    const requestId = ++listRequestId;
    browseTitle = genre + ' stations';
    setTab('browse');
    setStatus('Searching...');
    vscode.postMessage({ type: 'search', q: genre, tag: genre.toLowerCase(), requestId: requestId });
  }

  function requestHomePicks() {
    const requestId = ++picksRequestId;
    picksLoading = true;
    render();
    vscode.postMessage({ type: 'picks', requestId: requestId });
  }
 
  function render() {
    const list = $('list');
    list.textContent = '';
    const isHome = tab === 'browse' && !showingSearchResults;
    const usesCards = tab !== 'history';
    list.className = isHome
      ? 'min-h-0 flex-1 space-y-6 overflow-y-auto pt-3'
      : usesCards
      ? 'grid min-h-0 flex-1 grid-cols-2 content-start gap-2 overflow-y-auto pt-2'
      : 'min-h-0 flex-1 space-y-1 overflow-y-auto';
    const items = activeStations();
    $('clearHistoryButton').classList.toggle('hidden', tab !== 'history');
    $('clearHistoryButton').disabled = history.length === 0;
    updateTrackButtons();
    if (isHome) {
      renderHome(list);
      return;
    }
    if (!items.length) { return; }
    items.forEach(function (s) {
      const stationName = s.name.trim() || 'Unnamed';
      if (usesCards) {
        list.appendChild(createStationCard(s));
        return;
      }

      const row = document.createElement('div');
      row.className = 'group flex cursor-pointer items-center gap-3 rounded-md border border-transparent px-2 py-1.5 transition hover:bg-radio-hover focus-within:ring-2 focus-within:ring-radio-accent' +
        (current && current.stationuuid === s.stationuuid ? ' bg-radio-selected text-radio-selected-foreground' : '');
      row.title = stationName;
 
      const info = document.createElement('div');
      info.className = 'min-w-0 flex-1';
      const name = document.createElement('div');
      name.className = 'truncate text-sm font-medium';
      name.textContent = stationName;
      const meta = document.createElement('div');
      meta.className = 'truncate text-xs text-radio-muted';
      meta.textContent = stationMetadata(s);
      info.append(name, meta);
 
      row.append(info, createFavoriteButton(s, stationName, ''));
      if (tab === 'history') {
        const remove = document.createElement('button');
        remove.className = 'cursor-pointer rounded-md border-0 bg-transparent px-2 py-1 font-sans text-lg text-radio-muted transition hover:bg-radio-hover hover:text-radio-text focus:outline-none focus:ring-2 focus:ring-radio-accent';
        remove.type = 'button';
        remove.title = 'Delete from history';
        remove.setAttribute('aria-label', 'Delete ' + stationName + ' from history');
        remove.textContent = '\u00d7';
        remove.onclick = function (e) {
          e.stopPropagation();
          vscode.postMessage({ type: 'removeHistory', stationuuid: s.stationuuid });
        };
        row.appendChild(remove);
      }
      row.onclick = function () { play(s); };
      list.appendChild(row);
    });
  }
 
  function play(s, fromRefresh) {
    resetPlayback();
    if (!fromRefresh) {
      refreshAttemptedFor = null;
      stationRefreshRequestId += 1;
    }
    current = s;
    setMediaTitle(s.name.trim() || 'Unnamed');
    sourceUrls = [s.url_resolved, s.url].filter(function (url, index, urls) {
      return typeof url === 'string' && urls.indexOf(url) === index;
    });
    sourceUrlIndex = 0;
    retryCount = 0;
    hlsRecoveryAttempts = 0;
    setStatus('');
    updatePlayPause();
    const isHls = isHlsStation(s);
    if (isHls && HlsPlayer && HlsPlayer.isSupported()) {
      // Audio-only streams do not need the worker; disabling it also avoids webview blob-worker restrictions.
      const player = new HlsPlayer({ enableWorker: false });
      hlsPlayer = player;
      player.on(HlsPlayer.Events.MEDIA_ATTACHED, function () {
        if (hlsPlayer === player && current === s) { player.loadSource(s.url_resolved); }
      });
      player.on(HlsPlayer.Events.MANIFEST_PARSED, function () {
        if (hlsPlayer === player && current === s) { startPlayback(); }
      });
      player.on(HlsPlayer.Events.ERROR, function (_event, data) {
        if (hlsPlayer !== player) { return; }
        if (data.details === 'bufferAddCodecError' || data.details === 'bufferIncompatibleCodecsError') {
          clearHls();
          if (current === s && audio.canPlayType('application/vnd.apple.mpegurl')) {
            audio.src = s.url_resolved;
            startPlayback();
            return;
          }
          setStatus('This webview cannot decode this station’s audio codec. Try another station.');
          updatePlayPause();
          return;
        }
        if (!data.fatal) { return; }
        if (hlsRecoveryAttempts === 0 && data.type === 'networkError') {
          hlsRecoveryAttempts += 1;
          player.startLoad();
          return;
        }
        if (hlsRecoveryAttempts === 0 && data.type === 'mediaError') {
          hlsRecoveryAttempts += 1;
          player.recoverMediaError();
          return;
        }
        clearRetry();
        const reason = typeof data.details === 'string' ? data.details.slice(0, 80) : 'unknown HLS error';
        setStatus('HLS playback failed (' + reason + '). The stream may be offline or use an unsupported format.');
        updatePlayPause();
        clearHls();
      });
      player.attachMedia(audio);
    } else if (isHls && audio.canPlayType('application/vnd.apple.mpegurl')) {
      audio.src = s.url_resolved;
      startPlayback();
    } else if (isHls) {
      setStatus('This HLS stream format is not supported by the VS Code webview.');
    } else {
      audio.src = sourceUrls[sourceUrlIndex];
      startPlayback();
    }
    $('now').textContent = s.name.trim();
    $('liveBadge').classList.remove('hidden');
    setStationArtwork(s);
    vscode.postMessage({ type: 'played', station: s });
    render();
  }
 
  function stop() {
    resetPlayback();
    current = null;
    setMediaTitle('');
    updatePlayPause();
    $('now').textContent = '';
    $('liveBadge').classList.add('hidden');
    setStationArtwork(null);
    vscode.postMessage({ type: 'stopped' });
    render();
  }
 
  function setTab(t) {
    tab = t;
    Object.keys(TAB_BUTTONS).forEach(function (key) {
      const button = $(TAB_BUTTONS[key]);
      const active = key === t;
      button.className = active ? ACTIVE_TAB_CLASS : INACTIVE_TAB_CLASS;
      if (active) { button.setAttribute('aria-current', 'page'); }
      else { button.removeAttribute('aria-current'); }
    });
    $('title').textContent = t === 'fav' ? 'Favorites' : t === 'history' ? 'History' : t === 'trending' ? trendingTitle : browseTitle;
    $('title').classList.remove('hidden');
    render();
  }
 
  function search() {
    const q = $('q').value.trim();
    if (!q) {
      showingSearchResults = false;
      browseTitle = 'Start listening';
      setTab('browse');
      if (!trendingStations.length && !trendingLoading) { loadTrending(); }
      return;
    }
    showingSearchResults = true;
    trendingLoading = false;
    stations = [];
    const requestId = ++listRequestId;
    browseTitle = 'Results for "' + q + '"';
    setTab('browse');
    setStatus('Searching...');
    vscode.postMessage({ type: 'search', q: q, requestId: requestId });
  }

  function loadTrending() {
    trendingLoading = true;
    const requestId = ++listRequestId;
    setStatus('');
    render();
    vscode.postMessage({ type: 'browse', cc: $('country').value, requestId: requestId });
  }
 
  $('go').onclick = search;
  $('q').addEventListener('keydown', function (e) { if (e.key === 'Enter') { search(); } });
  $('country').onchange = function () {
    setTab('trending');
    loadTrending();
  };
  $('playPause').onclick = function () {
    if (!current) { return; }
    if (audio.paused) {
      startPlayback();
    } else {
      audio.pause();
    }
  };
  $('previous').onclick = function () { changeStation(-1); };
  $('next').onclick = function () { changeStation(1); };
  $('tabBrowse').onclick = function () {
    showingSearchResults = false;
    browseTitle = 'Start listening';
    setTab('browse');
  };
  $('tabTrending').onclick = function () {
    setTab('trending');
    if (!trendingStations.length && !trendingLoading) { loadTrending(); }
  };
  $('tabFav').onclick = function () { setTab('fav'); };
  $('tabHistory').onclick = function () { setTab('history'); };
  $('clearHistoryButton').onclick = function () {
    if (history.length) { vscode.postMessage({ type: 'clearHistory' }); }
  };
  setTab('browse');
  audio.addEventListener('play', updatePlayPause);
  audio.addEventListener('pause', updatePlayPause);
  audio.addEventListener('error', function () {
    if (!current) { return; }
    if (hlsPlayer || isHlsStation(current)) { return; }
    if (sourceFallbackPending) {
      if (audio.currentSrc && audio.currentSrc !== sourceUrls[sourceUrlIndex]) { return; }
      sourceFallbackPending = false;
    } else if (tryAlternateSource()) {
      return;
    }
    if (audio.error && audio.error.code === MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED) {
      showUnsupportedStreamError();
      return;
    }
    schedulePlaybackRetry('Stream interrupted');
  });
  audio.addEventListener('playing', function () {
    retryCount = 0;
    sourceFallbackPending = false;
    clearRetry();
    setStatus('');
    updatePlayPause();
  });
 
  window.addEventListener('message', function (e) {
    const m = e.data;
    if (!m || typeof m !== 'object' || typeof m.type !== 'string') { return; }
    if (m.type === 'stations') {
      if (m.requestId !== listRequestId) { return; }
      $('now').textContent = current ? current.name.trim() : '';
      stations = m.list;
      browseTitle = m.title;
      if (tab === 'browse') { $('title').textContent = browseTitle; }
      setStatus('');
      render();
    } else if (m.type === 'trending') {
      if (m.requestId !== listRequestId) { return; }
      trendingLoading = false;
      trendingStations = m.list;
      trendingTitle = m.title;
      if (tab === 'trending') { $('title').textContent = trendingTitle; }
      setStatus('');
      render();
    } else if (m.type === 'picks') {
      if (m.requestId !== picksRequestId) { return; }
      picksLoading = false;
      homePicks = m.list;
      if (tab === 'browse' && !showingSearchResults) { setStatus(''); }
      render();
    } else if (m.type === 'stationRefresh') {
      if (m.requestId !== stationRefreshRequestId || !current || !m.station ||
          m.station.stationuuid !== current.stationuuid) { return; }
      const updatedUrls = [m.station.url_resolved, m.station.url].filter(Boolean);
      if (!updatedUrls.some(function (url) { return sourceUrls.indexOf(url) < 0; })) {
        showUnsupportedStreamError();
      } else {
        play(m.station, true);
      }
    } else if (m.type === 'favorites') {
      favs = m.list;
      render();
    } else if (m.type === 'history') {
      history = m.list;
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
      if (m.requestType === 'picks') {
        if (m.requestId !== picksRequestId) { return; }
        picksLoading = false;
        if (tab === 'browse' && !showingSearchResults) { setStatus(m.message); }
        render();
        return;
      }
      if (m.requestType === 'refreshStation') {
        if (m.requestId !== stationRefreshRequestId) { return; }
        setStatus(m.message || 'Radio Browser could not refresh this station.');
        return;
      }
      if (m.requestId !== undefined && m.requestId !== listRequestId) { return; }
      if (m.requestType === 'ready') { picksLoading = false; }
      trendingLoading = false;
      $('now').textContent = current ? current.name.trim() : '';
      setStatus(m.message);
    }
  });
 
  trendingLoading = true;
  setStatus('');
  listRequestId += 1;
  vscode.postMessage({ type: 'ready', requestId: listRequestId });
  requestHomePicks();
</script>
</body>
</html>`;
}
 
