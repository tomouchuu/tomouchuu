<script lang="ts">
  import { createQuery } from '@tanstack/svelte-query'
  import HeadphonesIcon from '@lucide/svelte/icons/headphones';

  import { Skeleton } from '#lib/components/ui/skeleton/index.js';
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
</script>

{#snippet part(link: NowPlayingLink, className = '')}
  {#if link.url}
    <a
      href={link.url}
      title={link.name}
      target="_blank"
      rel="noopener noreferrer"
      class={cn('hover:underline', className)}
    >{link.name}</a>
  {:else}
    <span class={cn('font-medium', className)}>{link.name}</span>
  {/if}
{/snippet}

<div class="flex flex-col sm:flex-row justify-center items-center gap-2 sm:gap-4 my-2 text-lg w-full">
  {#if nowPlaying.status === 'success' && nowPlaying.data?.artworkUrl && nowPlaying.data.artworkUrl !== failedArtworkUrl}
    {@const artworkUrl = nowPlaying.data.artworkUrl}
    <img
      src={artworkUrl}
      alt={nowPlaying.data.album ? `${nowPlaying.data.album.name} cover` : `${nowPlaying.data.track.name} cover`}
      width="48"
      height="48"
      loading="lazy"
      decoding="async"
      referrerpolicy="no-referrer"
      class="size-12 flex-none rounded-md bg-muted object-cover"
      onerror={() => (failedArtworkUrl = artworkUrl)}
    />
  {:else}
    <HeadphonesIcon class="flex-none" aria-hidden="true" />
  {/if}
  {#if nowPlaying.status === 'pending'}
    <Skeleton class="h-8 rounded-lg grow" />
  {:else if nowPlaying.status === 'error'}
    <p>Could not load ListenBrainz data</p>
  {:else if !nowPlaying.data}
    <p>Nothing played recently</p>
  {:else}
    {@const current = nowPlaying.data}
    <p class="text-center sm:text-left min-w-0 break-words">
      <span class="text-muted-foreground">{current.nowPlaying ? 'Now playing' : 'Last played'}:</span>
      {@render part(current.track, 'font-medium')}
      by
      {#each current.artists as artist, index (index)}{#if index > 0},&#32;{/if}{@render part(artist)}{/each}
      {#if current.album}
        from
        {@render part(current.album)}
      {/if}
    </p>
  {/if}
</div>
