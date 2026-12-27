<script lang="ts">
  import { createQuery } from '@tanstack/svelte-query'
  import HeadphonesIcon from '@lucide/svelte/icons/headphones';

  import { Skeleton } from '#lib/components/ui/skeleton/index.js';
  import Sparkle from '#lib/components/sparkle/index.svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { cn } from '#lib/utils.ts';
  import {
    fetchNowPlaying,
    NOW_PLAYING_POLL_MS,
    type NowPlaying,
    type NowPlayingLink,
  } from '#lib/queries/nowplaying.ts'

  const nowPlaying = createQuery<NowPlaying | null, Error>(() => ({
    queryKey: ['nowplaying'],
    queryFn: () => fetchNowPlaying(),
    // The server caches Cider for 5 s; polling every 10 s stays well under that.
    refetchInterval: NOW_PLAYING_POLL_MS,
    // Stop polling while the tab is hidden; it refetches on focus.
    refetchIntervalInBackground: false,
    staleTime: 5000,
    retry: 1,
  }))

  // Remembers an artwork URL that failed to load, so we show the icon instead.
  let failedArtworkUrl = $state<string | undefined>();

  // The names are links, so each translated phrase is split where they go.
  const GAP = '\uFFFC';
  const byArtists = m.now_playing_by({ artists: GAP }).split(GAP);
  const fromAlbum = m.now_playing_from({ album: GAP }).split(GAP);
</script>

{#snippet part(link: NowPlayingLink, className = '')}
  {#if link.url}
    <a
      href={link.url}
      title={link.name}
      target="_blank"
      rel="noopener noreferrer"
      class={cn('rounded-sm decoration-idol-pink decoration-2 underline-offset-4 hover:underline', className)}
    >{link.name}</a>
  {:else}
    <span class={cn('font-medium', className)}>{link.name}</span>
  {/if}
{/snippet}

<!-- A little music-player card: artwork first, then what is on. -->
<div class="player glass-card relative flex flex-row justify-center items-center gap-4 sm:gap-5 rounded-3xl p-4 pr-5 sm:pr-6 text-lg w-full">
  <Sparkle class="absolute -top-2.5 -right-1.5 size-6 text-idol-pink drop-shadow-sm" />
  <Sparkle class="absolute -bottom-1.5 -left-1.5 size-4 text-idol-blue drop-shadow-sm" />

  <div class="artwork relative flex-none">
    <div class="artwork-glow" aria-hidden="true"></div>
    {#if nowPlaying.data?.artworkUrl && nowPlaying.data.artworkUrl !== failedArtworkUrl}
      {@const artworkUrl = nowPlaying.data.artworkUrl}
      <img
        src={artworkUrl}
        alt={m.now_playing_cover({ name: (nowPlaying.data.album ?? nowPlaying.data.track).name })}
        width="48"
        height="48"
        loading="lazy"
        decoding="async"
        referrerpolicy="no-referrer"
        class="relative size-20 sm:size-28 sm:short:size-20 flex-none rounded-2xl bg-muted object-cover ring-4 ring-(--ring-inner) shadow-lg"
        onerror={() => (failedArtworkUrl = artworkUrl)}
      />
    {:else}
      <div class="idol-ribbon relative grid size-20 sm:size-28 sm:short:size-20 place-items-center rounded-2xl ring-4 ring-(--ring-inner) shadow-lg">
        <HeadphonesIcon class="flex-none size-10 text-[#2a2250]" aria-hidden="true" />
      </div>
    {/if}
  </div>

  <div class="min-w-0 w-full sm:flex-1">
    <!-- The data first: after a failed refresh the last track is still there. -->
    {#if nowPlaying.data}
      {@const current = nowPlaying.data}
      <p class="text-left min-w-0 break-words text-base leading-snug text-muted-foreground">
        <span class="label mb-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium tracking-wide">
          {#if current.nowPlaying}
            <span class="equaliser" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
          {/if}
          <span>{current.nowPlaying ? m.now_playing_now() : m.now_playing_last()}</span>
        </span>
        <span class="block text-lg sm:text-2xl leading-tight font-extrabold text-foreground">
          {@render part(current.track, 'font-extrabold')}
        </span>
        <span class="mt-1.5 block">
          {byArtists[0]}<span class="text-foreground">{#each current.artists as artist, index (index)}{#if index > 0},&#32;{/if}{@render part(artist)}{/each}</span>{byArtists[1]}
        </span>
        {#if current.album}
          <span class="block">
            {fromAlbum[0]}<span class="text-foreground">{@render part(current.album)}</span>{fromAlbum[1]}
          </span>
        {/if}
      </p>
    {:else if nowPlaying.status === 'pending'}
      <div class="flex flex-col items-start gap-2">
        <Skeleton class="h-5 w-24 rounded-full" />
        <Skeleton class="h-8 w-full rounded-lg" />
        <Skeleton class="h-4 w-2/3 rounded-full" />
      </div>
    {:else if nowPlaying.status === 'error'}
      <p class="text-left">{m.now_playing_error()}</p>
    {:else}
      <p class="text-left">{m.now_playing_nothing()}</p>
    {/if}
  </div>
</div>

<style>
  .artwork-glow {
    position: absolute;
    inset: -0.6rem;
    border-radius: 1.6rem;
    background-image: conic-gradient(
      from 210deg,
      var(--idol-blue),
      var(--idol-lilac),
      var(--idol-pink),
      var(--idol-blue)
    );
    filter: blur(14px);
    opacity: 0.7;
  }
  .label {
    background-color: color-mix(in srgb, var(--idol-pink) 22%, transparent);
    border: 1px solid color-mix(in srgb, var(--idol-pink) 55%, transparent);
    color: var(--foreground);
  }
  .equaliser {
    display: inline-flex;
    align-items: flex-end;
    gap: 2px;
    height: 0.75rem;
  }
  .equaliser i {
    display: block;
    width: 3px;
    height: 100%;
    border-radius: 2px;
    background-color: var(--idol-link);
    transform-origin: 50% 100%;
  }
  .equaliser i:nth-child(1) {
    scale: 1 0.5;
  }
  .equaliser i:nth-child(2) {
    scale: 1 1;
  }
  .equaliser i:nth-child(3) {
    scale: 1 0.7;
  }
  .equaliser i:nth-child(4) {
    scale: 1 0.35;
  }

  @media (prefers-reduced-motion: no-preference) {
    .artwork-glow {
      animation: glow-pulse 4.5s ease-in-out infinite;
    }
    .equaliser i {
      animation: bounce 1.1s ease-in-out infinite alternate;
    }
    .equaliser i:nth-child(2) {
      animation-delay: -0.4s;
    }
    .equaliser i:nth-child(3) {
      animation-delay: -0.75s;
    }
    .equaliser i:nth-child(4) {
      animation-delay: -0.2s;
    }
  }
  @keyframes glow-pulse {
    0%,
    100% {
      opacity: 0.45;
      scale: 0.97;
    }
    50% {
      opacity: 0.85;
      scale: 1.04;
    }
  }
  @keyframes bounce {
    from {
      scale: 1 0.25;
    }
    to {
      scale: 1 1;
    }
  }
</style>
