# Now-playing options after the Last.fm API paywall

Research notes, written 4 December 2026, on how tomo.uchuu.dev could keep showing what Thomas is listening to now, or last listened to. Nothing below has been signed up for or deployed. Items marked **(unsure)** were not confirmed from a primary source.

Listening setup this has to cover:

- **Desktop:** Cider on the Mac (ao) and on the Linux machines.
- **Phone:** the iOS Music app on the iPhone (Duo).
- **Available infrastructure:** the Pi (ami) and miina (Coolify). An Apple Developer account is coming later this month.

## 1. What happened with Last.fm

The site's `/api/lastfm/latest` route calls `user.getRecentTracks`. Since 1 December 2026 that call returns HTTP 403 with error 33, `Pro Required`.

This is a platform-wide policy, not a problem with Thomas's key or account:

- **Announcement, posted 18 Nov 2026:** ["API keys will require Pro from 1st December"](https://support.last.fm/t/api-keys-will-require-pro-from-1st-december/121030). From 1 December, "holding a Last.fm API key will require a Last.fm Pro subscription". Without Pro, "all API methods other than those required for scrobbling will stop working". It applies to "whoever owns the key". The error code is 33.
- **New keys won't help.** "Creating a new key will require a Pro account." A key created while you have Pro can keep scrobbling after Pro lapses, but read methods stop working.
- **Scrobbling stays free.** Follow-up post, 26 Nov 2026: ["Pro will not be required to use scrobbling methods"](https://support.last.fm/t/api-update-pro-will-not-be-required-to-use-scrobbling-methods/121188). These methods still work for free keys:
  - `track.scrobble`
  - `track.updateNowPlaying`
  - `track.removeNowPlaying`
  - `auth.getSession`
  - `auth.getToken`
  - `auth.getMobileSession`

  `user.getRecentTracks` is not on the list. Commenters asked for it and staff haven't answered.
- **Apps built by others are unaffected.** Cider's built-in Last.fm scrobbling and iOS scrobbler apps use their developers' keys, so Thomas's Last.fm profile keeps filling up. What breaks is reading it back with his own key.
- **Cost of the fix:** an active Pro subscription on the key owner's account. Third-party sources put it at $4.99/month or $49.99/year **(unsure: I couldn't fetch last.fm/pro)**. Pro also unblocks `album.getInfo`, `artist.getInfo` and `track.getInfo` (the play counts in the widget).
- **Other projects** are reacting the same way: switching to ListenBrainz, paying for Pro, or shutting down (for example [scrobblify#224](https://github.com/taurheim/scrobblify/issues/224) and [lastfm-recently-played-readme#34](https://github.com/JeffreyCA/lastfm-recently-played-readme/issues/34)).

**PR #20** (graceful error handling plus hiding the widget) **was already merged** into `main` on 4 Dec 2026 (merge commit `f6bc1b5`). Nothing more is needed there. It was the right call whichever option below is chosen, because the widget now fails quietly instead of breaking.

## 2. Options

### 2.1 ListenBrainz (free, open, MetaBrainz)

- **Read API: no token, verified live on 4 Dec 2026**
  - `GET https://api.listenbrainz.org/1/user/{user}/playing-now` returns `{"payload":{"count":0|1,"listens":[...],"playing_now":true,...}}`. The listen has no `listened_at`. ([docs](https://listenbrainz.readthedocs.io/en/latest/users/api/core.html))
  - `GET https://api.listenbrainz.org/1/user/{user}/listens?count=1` returns the latest listen with `listened_at` and `track_metadata` (`artist_name`, `track_name`, `release_name`). It often includes an `mbid_mapping` with MusicBrainz IDs and a Cover Art Archive ID (`caa_id`, `caa_release_mbid`) for album art. ([JSON docs](https://listenbrainz.readthedocs.io/en/latest/users/json.html))
  - Both endpoints answered without an `Authorization` header and sent `access-control-allow-origin: *`.
- **Writing needs a token.** Submitting uses `POST /1/submit-listens` with `Authorization: Token <user token>` (from the ListenBrainz settings page). Only the scrobbler needs the token, not the site.
- **Now playing is temporary.** A `playing_now` submission is "only stored temporarily". The expiry isn't documented **(unsure)**.
- **Rate limits.** Docs ask for at most 1 request/second per client. The live headers showed `X-RateLimit-Limit: 30` per short window (`X-RateLimit-Reset-In: 3`) for an anonymous request. A valid `User-Agent` such as `Name/1.0 ( contact )` is mandatory, and requests without one "may be blocked". ([API docs](https://listenbrainz.readthedocs.io/en/latest/users/api/index.html))
- **Cost and longevity:** Free with no paid tier. MetaBrainz is a non-profit running it since 2015. There were load problems in mid-2026, including stalled Last.fm imports ([forum](https://community.metabrainz.org/t/last-fm-sync-stopped/815148)).
- **Last.fm import doesn't solve this.** ListenBrainz can import from Last.fm ("Connect services"), which would let Thomas keep scrobbling only to Last.fm. But the import is delayed, carries no now-playing, has stalled before, and depends on ListenBrainz's own Last.fm key under the new policy **(unsure if exempt)**. Treat it as a history backfill only.
- **Scrobblers that can feed it:**

  | Device | Scrobbler | Notes |
  |---|---|---|
  | Cider | Marketplace plugins: [ListenBrainz Scrobbler](https://marketplace.cider.sh/plugins/36) (thrizzle, 0.0.3, Jun 2025, sends ISRC) and [ListenBrainz](https://marketplace.cider.sh/plugins/10) (mar0xy, 1.1.0, Aug 2024) | Both are Cider 2-era plugins. **Compatibility with Cider 4 is unverified**, so test first. |
  | Linux | [Pano Scrobbler](https://kawaiidango.github.io/pano-scrobbler/) (free, GPL, Windows/Linux/Android; supports ListenBrainz/Libre.fm/Last.fm) | Probably picks up Cider through MPRIS **(unsure, inferred)**. No macOS build. |
  | iPhone | [FastScrobbler](https://apps.apple.com/us/app/fastscrobbler-for-last-fm/id6759501541) (free, $3.99 one-time Pro; iOS 17.6+; ListenBrainz since 7.0 in Aug 2026; updates now playing; imports Recently Played to recover missed plays) | One review says it needed "babysitting" on iOS 27. Its 7.2 release notes mention iPhone Duo support. |
  | iPhone | [Scrobbler for ListenBrainz](https://apps.apple.com/us/app/scrobbler-for-listenbrainz/id6762062811) (free with tip jar; iOS 26+; v3.3 from Oct 2026) | ListenBrainz-native. |
  | iPhone | [Scrobblie](https://apps.apple.com/us/app/scrobblie-last-fm-scrobbler/id6761430824) (free for 175 scrobbles/week; Pro $6.99/yr or $16.99 lifetime; iOS 26+) | Sends to ListenBrainz and Libre.fm. Recovers plays from all devices through the Apple Music API. |
  | Any | multi-scrobbler (see 2.3) | Account-wide hub. |

**Verdict:** best target for the site. It's free, the site needs no secret, it offers both now playing and last played, and it's well supported by scrobblers.

### 2.2 Libre.fm and other Last.fm-compatible services

- **Read API: keyless, verified live on 4 Dec 2026.** `https://libre.fm/2.0/?method=user.getrecenttracks&user={user}&format=json&limit=1` returned HTTP 200 with the latest track and no `api_key`. It uses the same JSON shape as Last.fm, so the existing mapping code would almost work as-is.
- **Now playing:** Whether `@attr.nowplaying` shows up after `track.updateNowPlaying` wasn't verified **(unsure)**.
- **Cider:** Cider 4 scrobbles to Libre.fm natively. 4.0.24 added "scrobbling to as many services as you like at once", and 4.0.27 (Sep 2026) fixed Libre.fm submissions, which had been silently failing ([changelog](https://cider.sh/changelogs/4.0.27)).
- **iPhone:** fewer options. Scrobblie supports Libre.fm. FastScrobbler and Scrobbler for ListenBrainz don't.
- **Reliability:** Libre.fm is a small volunteer GNU FM service with a history of downtime. It reopened to new users in April 2026. My first test request timed out after 15 s and the retry answered in about 1.5 s.
- **Other services:** I found no other free Last.fm-compatible hosted service worth relying on. Self-hosted GNU FM or Maloja's Audioscrobbler API are the alternatives.

**Verdict:** a decent fallback, and the least effort on desktop. It's weaker on iPhone and longevity.

### 2.3 Self-hosted: multi-scrobbler, Maloja, Koito

**[multi-scrobbler](https://foxxmd.github.io/multi-scrobbler/configuration/sources/)** (FoxxMD; v0.21.x, active in Nov 2026)

- **What it is:** a bridge from many sources to many clients (ListenBrainz, Maloja, Koito, Last.fm and others). It supports now playing towards clients. It's a single Node container and should run fine on miina, or on the Pi as a backup **(no official RAM figures)**.
- **Apple Music source (added in 0.15.0, mid-2026)**
  - It polls your Apple Music listening history every 60 s by default. That history is account-wide, so it covers **iPhone, Cider and the Mac/Linux machines in one place**.
  - **Without a developer account:** use the `media-user-token` cookie plus the browser's JWT from music.apple.com. That JWT lasts at most 35 days and is replaced by hand.
  - **With the Apple Developer account:** a MusicKit key (Key ID, Team ID, `.p8`) lets it mint developer tokens automatically.
  - The Media User Token "will eventually expire", and you redo the extraction step by hand.
  - **Limitations:** history only, so no live now playing. Apple gives no timestamps, so multi-scrobbler estimates them backwards from durations. A song on loop is collapsed into one play.
  - ([source docs](https://foxxmd.github.io/multi-scrobbler/configuration/sources/applemusic/))
- **Ingress sources:** Last.fm, ListenBrainz and WebScrobbler endpoints let other scrobblers push to it. There's no Cider-specific source. An MPRIS source exists for Linux desktops.
- **Read endpoint:** multi-scrobbler's ListenBrainz endpoint API lists a "Get Playing Now" route **(unverified)**. The simpler design is to forward to ListenBrainz and have the site read ListenBrainz, so nothing self-hosted needs to be public.

**[Maloja](https://github.com/krateng/maloja)**

- Accepts ListenBrainz and GNU FM (Audioscrobbler) style scrobbles. Cider 4 supports it natively.
- Has a native read API (see `/api_explorer`) and can proxy-scrobble onward.
- The README says it is "only receiving security updates" while the author works on `maloja-rs`.
- No now-playing support is documented.
- **Verdict:** not a good new dependency.

**[Koito](https://github.com/gabehf/Koito)**

- A ListenBrainz-compatible self-hosted scrobbler (Go, Docker, port 4110) that can relay to other ListenBrainz-compatible servers.
- Self-described as "unstable" with breaking changes.
- `playing_now` support and a public read endpoint aren't documented **(unsure)**.
- **Verdict:** nice for owning your stats, but not needed for the widget.

### 2.4 Cider itself

- **Version and platforms:** current is **4.0.40** (26 Oct 2026) on Windows, macOS and Linux (Electron on Mac/Linux). It's a paid licence, about $3.99 per user testimonials **(unsure)**. There's no iOS client; Cider Remote only controls the desktop app. ([changelogs](https://cider.sh/changelogs))
- **Built-in scrobbling:** Last.fm, Libre.fm and Maloja, all at once since 4.0.24/4.0.27. **Native ListenBrainz isn't mentioned in any changelog**, so it needs a marketplace plugin (see 2.1).
- **Local RPC API** ([docs](https://cider.gitbook.io/welcome-to-gitbook/docs/1.client/rpc))
  - Served at `http://localhost:10767` and enabled under Settings → Connectivity → Manage External Application Access.
  - Needs an `apptoken` header unless auth is disabled.
  - `GET /api/v1/playback/now-playing` returns the current song (name, artist, album, artwork, duration, `currentPlaybackTime`).
  - `GET /api/v1/playback/is-playing` returns a boolean.
  - Cider ships Socket.IO, but the event channel isn't documented **(unsure)**.
- **Fallback use of the RPC API:** a small agent on each desktop could poll `now-playing` every few seconds and post `playing_now` plus `single` listens to ListenBrainz. It could also post to the Pi's Endfield notify endpoint, but that would put Thomas's machines in the site's data path. That's maybe 50 lines, but it's one more thing to keep running on each machine. Use it only if the plugins don't work on Cider 4.

### 2.5 Apple Music API directly from the Worker

- **Endpoint:** `GET https://api.music.apple.com/v1/me/recent/played/tracks?limit=1`. It needs `Authorization: Bearer <developer token>` plus `Music-User-Token: <token>`. It returns recently played songs across all devices, **without timestamps**. **There's no "now playing" endpoint.**
- **Developer token:** an ES256 JWT signed with a MusicKit key, valid for at most 6 months (15,777,000 s). That requires the Apple Developer Program ($99/yr), which is arriving this month. A Worker could mint it on each request from the `.p8` stored as a secret, or Thomas could rotate a pre-signed one twice a year.
- **Music User Token:** obtained by signing in through MusicKit JS (`music.authorize()`) on a small page.
  - It can't be refreshed. Community reports say it lasts about 6 months, but Apple doesn't document a lifetime and some developers saw it expire within days ([Apple forum](https://developer.apple.com/forums/thread/724576)) **(unsure)**.
  - The Worker would hold it as a secret, and Thomas would redo the sign-in whenever it dies.
- **Effort:** low to moderate, and it covers iPhone and Cider. But it gives "last played" only, with no time and no play counts, and token expiry will eventually break it silently.
- **Verdict:** a backstop, not the main source.

### 2.6 iPhone side

iOS doesn't let apps observe Music playback freely, so every iOS scrobbler is a mix of live detection while the app is alive plus recovery from Apple's recently-played history. Expect occasional missed or late plays.

- **Options:** FastScrobbler, Scrobbler for ListenBrainz and Scrobblie, all covered in the 2.1 table.
- **Marvis Pro** (about $12) scrobbles to Last.fm only. I found no ListenBrainz support.
- **Last.fm's official app** can submit library plays to Last.fm. That's useless for the site now.
- **Account-wide alternative:** multi-scrobbler's Apple Music source (2.3) reads the same history server-side with no phone app at all, at the cost of no now playing.

### 2.7 Other notes

- **Last.fm Pro** is the zero-code option: about $50/yr and the widget comes back unchanged, play counts included. It isn't free, so it's out of scope, but it's the honest baseline.
- **Play counts:** the widget currently shows per-track/artist/album counts from Last.fm `*.getInfo`. ListenBrainz has no cheap per-item user play count; its stats endpoints are top-N lists, refreshed periodically. Moving to ListenBrainz likely means dropping the counts or replacing them with links (MusicBrainz or Apple Music).
- **Duplicates:** if both a live scrobbler and multi-scrobbler's Apple Music source send the same plays to ListenBrainz, duplicates are likely. Pick one source per device, or configure multi-scrobbler's duplicate checks.

## 3. Comparison

| Option | Cost | Cider (Mac/Linux) | iPhone (Music app) | Now playing | Freshness | Site call / secret | Setup | Longevity |
|---|---|---|---|---|---|---|---|---|
| **ListenBrainz** + scrobblers | Free | Plugin (Cider 4 unverified), or Pano on Linux, or RPC agent | FastScrobbler / Scrobbler for LB | ✅ `playing-now` | Seconds (live scrobblers) | `GET api.listenbrainz.org/1/user/{u}/playing-now` + `/listens?count=1`, **no secret** | Low | Good (non-profit, open) |
| ListenBrainz + **multi-scrobbler** Apple Music source | Free (self-hosted on miina) | ✅ via Apple history | ✅ via Apple history | ❌ (history only) | ~1–3 min | Same as above, no secret | Medium; token re-extraction every 35 days until the MusicKit key, then just the user token | Good; one container to keep alive |
| **Libre.fm** | Free | ✅ native in Cider 4 | Scrobblie only | Probably **(unsure)** | Seconds | `GET libre.fm/2.0/?method=user.getrecenttracks…`, no secret | Lowest on desktop | Fragile (small volunteer service) |
| Apple Music API direct | $99/yr dev account (already planned) | ✅ | ✅ | ❌ | ~Minutes, no timestamps | `GET api.music.apple.com/v1/me/recent/played/tracks`, **2 secrets** (`.p8`/dev token + user token) | Medium | User token expires unpredictably |
| Maloja / Koito self-hosted | Free | Maloja native in Cider; Koito via LB plugin | Via LB-compatible iOS apps **(unsure custom URL)** | Maloja ❌ / Koito ? | Seconds | Must expose own API publicly | Medium–high | Maloja security-only; Koito "unstable" |
| Cider RPC agent | Free | ✅ (only while Cider runs) | ❌ | ✅ | Seconds | Whatever it forwards to | Medium (agent per machine) | Depends on undocumented-ish local API |
| Last.fm Pro | ~$50/yr | ✅ (already) | ✅ (already) | ✅ | Seconds | Unchanged | None | Fine while paying |

## 4. Recommendation

1. **Make ListenBrainz the source the site reads.** It's free, the Worker needs no secret, it has both now playing and last played, and nearly every scrobbler now supports it. Feed it like this:
   - **Desktop:** install the ListenBrainz Scrobbler marketplace plugin in Cider 4 on ao and confirm a listen and a now-playing show up. If it doesn't work on Cider 4, use Pano Scrobbler on Linux, and on the Mac fall back to the small Cider RPC agent (2.4). Leave Cider's built-in Last.fm scrobbling on, since scrobbling stays free and keeps the Last.fm profile complete.
   - **iPhone:** install FastScrobbler (iOS 17.6+, free; Duo support noted in 7.2) and link ListenBrainz. If you're on iOS 26, also try Scrobbler for ListenBrainz and keep whichever misses fewer plays.
2. **Optional backstop, after the Apple Developer account arrives:** run multi-scrobbler on miina with the Apple Music source using a MusicKit key, forwarding to ListenBrainz. It catches plays the iOS app misses. Enable it only if live scrobblers prove unreliable, and watch for duplicates.
3. **Fallbacks, in order:**
   - **Libre.fm:** Cider 4 sends there natively and the site's existing mapping nearly fits, but the iPhone side and uptime are weaker.
   - **Apple Music API direct:** last played only, with tokens to babysit.
   - **Last.fm Pro:** if Thomas decides $50/yr is worth zero work.
4. **Skip** Maloja (security-only maintenance) and Koito (unstable) for this purpose.

### Concrete next steps

1. **Create a ListenBrainz account** (free; MusicBrainz login) and note the username and user token. Don't put the token in this repo; only scrobblers need it.
2. **Optionally import Last.fm history** once through ListenBrainz's "Connect services" (or an export) so the profile isn't empty.
3. **Desktop:** in Cider on ao, go to Marketplace → ListenBrainz Scrobbler and paste the token. Play a track and check `listenbrainz.org/user/{user}`. Repeat on the Linux machines, or use Pano Scrobbler there.
4. **iPhone:** install FastScrobbler and link ListenBrainz.
5. **Later this month:** decide whether multi-scrobbler is needed, based on how many iPhone plays go missing.

### Site change (sketch, no code yet)

- **Route:** replace `/api/lastfm/latest` (or add `/api/listenbrainz/latest`) in `src/routes/api/[...slugs]/`. Have it call `GET https://api.listenbrainz.org/1/user/{user}/playing-now` with a `User-Agent` such as `Tomo-API/<version> ( https://tomo.uchuu.dev )`.
- **Mapping:** if `payload.count === 1`, map `listens[0].track_metadata` to `{ artist: artist_name, album: release_name, track: track_name, isLive: true }`. Otherwise call `GET …/listens?count=1` and map the same way with `isLive: false`, optionally exposing `listened_at` for "x minutes ago".
- **Secrets and caching:** no secret, so `LASTFM_API_KEY` could be retired once Last.fm is gone entirely. Cache the response at the edge for about 30 s to stay far below rate limits.
- **Album art:** optional, from `mbid_mapping.caa_release_mbid` / `caa_id` via `coverartarchive.org`.
- **Widget:** drop or replace the play-count lines (`album`/`artist`/`track` from `*.getInfo`), since those still need Pro and ListenBrainz has no direct equivalent. Point links at ListenBrainz/MusicBrainz instead of Last.fm. Rename the component from "last-fm" if the source changes. Re-enable the widget that PR #20 hid.
