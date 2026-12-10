<script lang="ts">
  import { createQuery } from '@tanstack/svelte-query'
  import HeadphonesIcon from '@lucide/svelte/icons/headphones';

  import { Skeleton } from '#lib/components/ui/skeleton/index.js';
  import { fetchListenBrainzData, type ListenBrainzTrack } from '#lib/queries/listenbrainz.ts'

  const listenbrainz = createQuery<
    ListenBrainzTrack | null,
    Error
  >(() => ({
    queryKey: ['listenbrainz'],
    queryFn: () => fetchListenBrainzData(),
    refetchInterval: 60000, // 1min
    staleTime: 30000, // 30s
    retry: 1,
  }))
</script>

{#snippet part(text: string, href?: string)}
  {#if href}
    <a {href} title={text} target="_blank" rel="noopener" class="hover:underline">{text}</a>
  {:else}
    <span class="font-medium">{text}</span>
  {/if}
{/snippet}

<div class="flex flex-col sm:flex-row justify-center items-center gap-2 sm:gap-4 my-2 text-lg w-full">
  {#if listenbrainz.status === 'success' && listenbrainz.data?.coverArtUrl}
    <img
      src={listenbrainz.data.coverArtUrl}
      alt={listenbrainz.data.release ? `${listenbrainz.data.release} cover` : ''}
      width="48"
      height="48"
      loading="lazy"
      class="size-12 flex-none rounded-md"
    />
  {:else}
    <HeadphonesIcon class="flex-none" />
  {/if}
  {#if listenbrainz.status === 'pending'}
    <Skeleton class="h-8 rounded-lg grow" />
  {:else if listenbrainz.status === 'error'}
    <p>Could not load ListenBrainz data</p>
  {:else if !listenbrainz.data}
    <p>Nothing played recently</p>
  {:else}
    {@const listen = listenbrainz.data}
    <p>
      <span class="text-muted-foreground">{listen.nowPlaying ? 'Now playing' : 'Last played'}:</span>
      {@render part(listen.track, listen.trackUrl)}
      by
      {@render part(listen.artist, listen.artistUrl)}
      {#if listen.release}
        from
        {@render part(listen.release, listen.releaseUrl)}
      {/if}
    </p>
  {/if}
</div>
