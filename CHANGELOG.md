# Change Log

All notable changes to the "EXT Radio" extension will be documented in this file.

Check [Keep a Changelog](http://keepachangelog.com/) for recommendations on how to structure this file.

## [Unreleased]

### Changed
- Rewrote the README to market current features and condensed the architecture and playback guides.
- Reused DOM construction and station-name helpers, consolidated HTTPS URL validation, and removed duplicate layout padding and selector rules.
- Constrained the document and station list to the viewport width to remove unused horizontal space.
- Reduced genre tile height and badge size while preserving the current compact horizontal card layout.
- Replaced default webview body padding with a 3px outer inset and removed redundant player padding declarations.
- Set the system media title to the current station name while playing.
- Flattened the genre shortcut tiles to match station cards, removing their outlined edge.
- Expanded Home's horizontal genre shortcuts to 20 common radio categories.
- Restored the compact country picker, restyled genre shortcuts with station-card-like initial badges at their existing size, and increased Our picks to up to 20 stations.
- Hid scrollbar tracks, thumbs, and arrow buttons on Home carousels while preserving horizontal scrolling.
- Removed the redundant arrow from genre tiles while preserving horizontal Home scrolling.
- Changed Home’s genre, recently played, and Our picks sections to horizontally scrollable rows.
- Changed README screenshot links to public GitHub raw URLs so they render on the VS Code extension details page.
- Reused shared station UUID validation, history deduplication, and Home section/card-grid builders to reduce duplicated logic while preserving current behavior.

### Added
- Added an RGB EXT Radio VSIX icon and README screenshots for Home, Trending, Favorites, and History.
- Added a Home dashboard with recent stations, Trending quick picks, and favorite shortcuts alongside search.
- Reused Trending artwork cards for search results and decoupled initial suggestions from country-list loading.
- Rendered Trending suggestions as compact cards with station artwork, title, metadata, and favorite controls.
- Added persistent listening history for the 20 most recently selected stations, with individual and bulk deletion.
- Replaced bottom navigation labels with local Font Awesome house, fire, and outlined star icons, retaining accessible labels and tooltips.
- Added a Trending navigation tab for popular station suggestions, separate from Browse search results and Favorites.
- Show the full station name in a tooltip when hovering anywhere over its list row.
- Added fluid sidebar spacing and smaller control/artwork sizing for narrow and short webview dimensions.
- Added Font Awesome Free SVG icons for search and the Previous, Play/Pause, and Next controls without adding a runtime dependency.
- Added Previous and Next station controls that navigate the selected Browse or Favorites list.
- Added the open-source hls.js runtime for HLS stations and a station-name placeholder when no logo is available.
- Highlighted favorited stations with a yellow star and accessible pressed state.
- Replaced raw unsupported-source playback errors with a clearer format and stream availability message.
- Displayed a prominent Searching state in the player title area while station searches are pending.
- Centered the station title and added a red LIVE superscript during playback.
- Displayed validated HTTPS station artwork above the current station title and playback controls.
- Allowed the empty country code for Worldwide Browse requests and hid the station list scrollbar while retaining scrolling.
- Reloaded country-aware suggested stations whenever Browse is selected and discarded stale search responses.
- Added a persistent bottom navigation bar for Browse and Favorites while station results scroll independently.
- Secure HTTPS-only station validation, persistent favorites, and bounded stream retries.
- Added a 20-second timeout, redirect rejection, and 2 MiB response limit for Radio Browser API calls.
- Replaced raw timeout exceptions with a player message that points users to check their connection and retry.
- Documented webview CSP, message validation, API limits, and station URL handling.
- Prevented station names from injecting VS Code status-bar codicon markup.

### Changed
- Compacted the country picker and simplified genre cards to teal-accented labels without subtext.
- Added breathing room below Favorites/Trending headings and reordered Home to Genres, Recently played, then Our picks; restored genre tiles with eight popular shortcuts.
- Added Radio Browser mirror failover and one station UUID refresh when playback URLs fail.
- Renamed the Trending heading to Trending Now and added one secure original-URL fallback for direct streams.
- Renamed the Listen To heading to Start Listening and added padding between the Home heading and content sections.
- Styled genre shortcuts as station-card-like tiles with local themed artwork.
- Ordered Home as Recently played (up to four), genre shortcuts, then Our picks.
- Replaced duplicate Home lists with eight random station picks and a Shuffle action.
- Show the Listen To heading immediately on startup instead of waiting for the first Trending response.
- Displayed Favorites with the same artwork card layout as Browse and Listen To.
- Kept empty station lists blank instead of showing prompts or a suggestions loading label.
- Moved Trending's loading message into the station-list empty state.
- Shared stream teardown between station changes and Stop, and removed the empty deactivation hook.
- Added brief comments at request cancellation and retry boundaries to explain the safety checks.
- Updated Tailwind's content scan to follow the webview template after the UI module split, restoring generated layout and color utilities.
- Split the activation entry point, Radio Browser client, webview provider, and webview UI into focused modules; consolidated repeated tab, station-list, metadata, and history-save logic.
- Added request IDs so late Trending responses cannot clear or replace an active search.
- Standardized user-facing project branding as “EXT Radio” in the README, changelog, package description, and player header.
- Renamed the Trending content heading to “Listen To.”
- Centered the station title independently from the adjacent LIVE badge.
- Reduced the size of the red LIVE superscript beside the playing station title.
- Matched the History icon color to the teal Home icon.
- Applied the supplied teal, red, yellow, and green colors to the navbar icons and changed the active-tab treatment to preserve icon contrast.
- Restored VS Code theme-based canvas, surface, text, and selection colors while keeping the app's teal accent fixed.
- Switched the webview from host-provided theme colors to an explicit charcoal and teal palette so key UI colors remain visible across VS Code themes.
- Restyled the country selector as a rounded control with globe and chevron indicators, focus feedback, and a native accessible select.
- Retried transient playback promise rejections with the existing bounded backoff and showed a direct prompt for autoplay blocks.
- Retried transient Radio Browser request failures once and ignored errors from superseded station searches and browse loads.
- Centered the player status line used for search progress and playback messages.
- Moved the station search progress message from the now-playing title to the status line below playback controls.
- Added dark charcoal and teal fallback values for missing VS Code color theme tokens so the webview retains its UI palette.
- Moved country-based popular station suggestions into Trending; changing the country refreshes that list.
- Made Browse navigation return to the current list without automatically reloading suggestions.
- Removed `--disable-extensions` from the Extension Development Host launch arguments so the workspace extension can activate during F5 runs.
- Changed the F5 prelaunch task from a background watcher to a one-shot compile task to avoid Windows watch-task launch failures.
- Added native HLS fallback when Media Source Extensions reject a station codec, with an explicit unsupported-codec message when no fallback exists.
- Removed the accent-colored backgrounds from Previous, Play/Pause, and Next while preserving neutral hover and focus states.
- Switched Previous/Next/Play/Pause to Font Awesome Free Regular circled icons.
- Added a single HLS network/media recovery attempt and disabled HLS worker usage for audio-only streams in the VS Code webview.
- Matched Previous/Next button colors to Play/Pause and removed the Search text label while retaining its accessible name.
- Left the player title area blank when idle; it now shows Searching only during a search and the station name during playback.
- Cleared the duplicate small status-line Searching message while the larger player title shows search progress.
- Rounded station artwork corners to 3px and removed the volume slider; playback now stays at 100% volume.
- Made station artwork a block element so its automatic margins center it in the player area.
- Removed the player card border, background, padding, and corner radius while retaining its layout wrapper.
- Removed the redundant Stop button and in-row live bar; the volume slider now uses available sidebar width, while Stop remains available in the status bar.
- Validated webview messages against per-message fields and ignored malformed extension-to-webview events.
- Fixed playback and retry handlers so they can call the shared startPlayback function.
- Documented the implemented radio features and clarified that YouTube playback and downloading are not available.
- Replaced the native seekable audio controls with play/pause, volume, and a fixed live-stream indicator.
- Added a theme-aware Tailwind webview design using a 60-30-10 canvas, surface, and accent palette.
- Hid scrollbar chrome without disabling scrolling and flattened input and control styling to make better use of sidebar space.
- Applied VS Code theme-aware foreground and background colors to the country selector and its option list.
- Suppressed stale and expected `AbortError` play rejections during station changes and retries.
- Made an empty search submit load Browse suggestions for the selected country or worldwide.
