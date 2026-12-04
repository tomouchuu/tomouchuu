<script lang="ts">
  import thomasImage from "$lib/assets/images/thomas.jpg";
  import { Avatar, AvatarFallback, AvatarImage } from "$lib/components/ui/avatar/index.js";
  import { m } from '$lib/paraglide/messages.js';

  // Last.fm widget hidden: the Last.fm API now requires a Pro subscription
  // (error 33). Restore this import and the section below to bring it back.
  // import LastFm from "$lib/components/homepage/last-fm/index.svelte";
  import Socials from "$lib/components/socials/index.svelte";
  import Status from "$lib/components/homepage/status/index.svelte";
  import Toggles from '$lib/components/toggles/index.svelte';

	import { createQuery } from '@tanstack/svelte-query'
  import { fetchPersonalData, type PersonalData } from "$lib/queries/personal";

  const personal = createQuery<
    PersonalData,
    Error
  >(() => ({
    queryKey: ['personal'],
    queryFn: () => fetchPersonalData(),
    refetchInterval: 120000, // 2mins
    staleTime: 30000, // 30s
    retry: 1,
  }))
</script>

<svelte:head>
  <title>{m.thomas()}@{m.uchuu()}</title>
</svelte:head>

<div class="container max-w-5xl mx-auto p-5 pb-0 flex flex-col gap-4">
  <div class="flex items-center justify-between">
    <div class="flex-1"></div>
    <Toggles />
  </div>
</div>

<main class="container max-w-3xl mx-auto px-5 md:px-0 min-h-full flex flex-1 flex-col justify-center items-center text-center">
  <section class="relative">
    <Avatar class="size-64 mb-2" style="view-transition-name: thomas-image">
      <AvatarImage src={thomasImage} />
      <AvatarFallback>TM</AvatarFallback>
    </Avatar>
    {#if personal.data?.status}
      <Status class="absolute top-5 right-1/9" status={personal.data.status} />
    {/if}
  </section>

  <h1 class="text-4xl font-bold mb-2">{m.thomas()}</h1>
  <p class="text-lg">{personal.data?.work[0].title}</p>
  <p class="text-lg">{personal.data?.location}</p>

  <div class="mt-4 flex h-5 justify-center items-center space-x-4 text-sm">
    <a href="/about" class="hover:underline">
      {m.AboutPage()}
    </a>
  </div>

  <!-- Last.fm widget hidden until the Last.fm API key issue is resolved.
  <section class="w-full my-4">
    <LastFm />
  </section>
  -->

  <section class="w-2/3 mt-2 mb-4">
    <Socials socials={personal.data?.contact} />
  </section>
</main>
