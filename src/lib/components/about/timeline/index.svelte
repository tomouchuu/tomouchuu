<script lang="ts">
  import { onMount } from 'svelte'
  import { fetchPersonalData, type WorkItem } from '#lib/queries/personal.ts'
  import { m } from '#lib/paraglide/messages.js';
  import { Skeleton } from '#lib/components/ui/skeleton/index.js';
  import Sparkle from '#lib/components/sparkle/index.svelte';

  type Props = {
    /** Work history preloaded by the route; when absent it is fetched on mount. */
    initialWork?: WorkItem[] | null
  }

  const { initialWork = null }: Props = $props()

  // Preloaded data is only a starting value; later fetches own the state.
  // svelte-ignore state_referenced_locally
  let status = $state<'pending' | 'success' | 'error'>(initialWork ? 'success' : 'pending')
  // svelte-ignore state_referenced_locally
  let work = $state<WorkItem[]>(initialWork ?? [])

  onMount(async () => {
    if (status === 'success') return
    try {
      const data = await fetchPersonalData()
      work = data?.work ?? []
      status = 'success'
    } catch (e) {
      status = 'error'
    }
  })
</script>

<div>
  <h2 class="idol-title inline-block text-2xl font-extrabold tracking-tight">{m.timeline_title()}</h2>
  <div class="idol-ribbon h-1 w-14 rounded-full mt-1 mb-6" aria-hidden="true"></div>

  {#if status === 'pending'}
    <div class="space-y-4">
      <Skeleton class="h-6 w-40" />
      <div class="space-y-3">
        {#each Array(4) as _, index (index)}
          <div class="flex items-start space-x-4">
            <div class="idol-ribbon size-3 rounded-full mt-1.5"></div>
            <div class="flex-1">
              <Skeleton class="h-5 w-64" />
              <Skeleton class="h-4 w-40 mt-2" />
              <Skeleton class="h-4 w-full mt-2" />
            </div>
          </div>
        {/each}
      </div>
    </div>
  {:else if status === 'error'}
    <p>{m.timeline_error()}</p>
  {:else}
    <!-- Stepped list threaded on a pastel ribbon, one star per stop. -->
    <ol class="ribbon relative ml-3">
      {#each work as item (item.company + item.date)}
        <li class="relative mb-7 ps-8 last:mb-0">
          <span class="absolute -start-3 top-0 grid size-6 place-items-center rounded-full bg-(--ring-inner) text-idol-link shadow-sm ring-1 ring-(--glass-border)">
            <Sparkle shape="star" class="size-3.5" />
          </span>
          <div class="flex flex-col items-start">
            <div class="flex items-center gap-2">
              <h3 class="font-medium leading-snug">
                {item.title}
                {item.company && ' @ '}
                {#if item.url}
                  <a href={item.url} target="_blank" rel="noopener" class="idol-link">{item.company}</a>
                {:else}
                  {item.company}
                {/if}
              </h3>
            </div>
            <time class="date mt-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium">{item.date}</time>
            {#if item.description}
              <p class="mt-2 text-sm leading-relaxed">{item.description}</p>
            {/if}
          </div>
        </li>
      {/each}
    </ol>
  {/if}
</div>

<style>
  .ribbon::before {
    content: "";
    position: absolute;
    inset-block: 0.5rem;
    inset-inline-start: -2px;
    width: 4px;
    border-radius: 9999px;
    background-image: linear-gradient(180deg, var(--idol-blue), var(--idol-lilac), var(--idol-pink));
  }
  .date {
    background-color: color-mix(in srgb, var(--idol-lilac) 24%, transparent);
    border: 1px solid color-mix(in srgb, var(--idol-lilac) 60%, transparent);
    color: var(--foreground);
  }
</style>
