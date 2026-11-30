import { getApp } from "$lib/queries/index";

import type {
  LastFmAlbum,
  LastFmArtist,
  LastFmTrack,
  LastFmLatestTrack,
} from "../../routes/api/[...slugs]/lastfm";

export type LastfmResult = {
  album: LastFmAlbum | null;
  artist: LastFmArtist | null;
  track: LastFmTrack | null;
  isLive?: boolean;
};

export async function fetchLastfmData(
  baseUrl?: string,
  fetcher?: typeof globalThis.fetch,
): Promise<LastfmResult> {
  const app = getApp(baseUrl, fetcher);

  // Eden resolves (rather than throws) on HTTP errors, returning
  // `{ data: null, error }`, so check `error` before reading `data`.
  const latestResp = await app.api.lastfm.latest.get();
  const initial: LastFmLatestTrack | null = latestResp.error
    ? null
    : latestResp.data;

  if (!initial) {
    throw new Error("No initial data");
  }

  const albumResp = await app.api.lastfm.album.post({
    album: initial.album,
    artist: initial.artist,
  });
  const artistResp = await app.api.lastfm.artist.post({
    artist: initial.artist,
  });
  const trackResp = await app.api.lastfm.track.post({
    artist: initial.artist,
    track: initial.track,
  });

  const album: LastFmAlbum | null = albumResp.error ? null : albumResp.data;
  const artist: LastFmArtist | null = artistResp.error ? null : artistResp.data;
  const track: LastFmTrack | null = trackResp.error ? null : trackResp.data;

  if (!album && !artist && !track) {
    throw new Error("No data found");
  }

  return {
    album: album ?? null,
    artist: artist ?? null,
    track: track ?? null,
    isLive: initial.isLive,
  };
}
