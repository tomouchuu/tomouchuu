/**
 * Trimmed Cider link bodies: only the fields the site reads, no device data.
 * Shape taken from `GET https://exp-rise.cider.sh/api/v2/link/public/<id>`.
 */
export const ciderPlayingBody = {
  version: 1,
  status: "playing",
  updatedAt: 1797629196552,
  playback: { playing: true, positionMs: 4604, durationMs: 211774, rate: 1, at: 1797629196408 },
  track: {
    kind: "song",
    title: "On Video",
    artist: "Phoebe Bridgers",
    artists: [
      {
        name: "Phoebe Bridgers",
        catalogId: "697833299",
        url: "https://music.apple.com/jp/artist/phoebe-bridgers/697833299?l=en-US",
      },
    ],
    album: {
      title: "Primetime (Original Soundtrack)",
      catalogId: "6809563378",
      url: "https://music.apple.com/jp/album/primetime-original-soundtrack/6809563378?l=en-US",
    },
    artwork: {
      url: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/61/15/cd/cover.jpg/600x600bb.jpg",
      template: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/61/15/cd/cover.jpg/{w}x{h}bb.jpg",
      width: 1400,
      height: 1400,
    },
    durationMs: 211774,
    urls: { appleMusic: "https://music.apple.com/jp/album/on-video/6809563378?i=6809563688&l=en-US" },
  },
  lastPlayed: null,
};

export const ciderPausedBody = {
  ...ciderPlayingBody,
  status: "paused",
  playback: { ...ciderPlayingBody.playback, playing: false },
};
