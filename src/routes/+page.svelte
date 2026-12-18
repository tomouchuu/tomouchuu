<script lang="ts">
  import thomasImage from "#lib/assets/images/thomas.jpg";
  import { Avatar, AvatarFallback, AvatarImage } from "#lib/components/ui/avatar/index.js";
  import { m } from '#lib/paraglide/messages.js';

  import NowPlaying from "#lib/components/homepage/now-playing/index.svelte";
  import Socials from "#lib/components/socials/index.svelte";
  import Status from "#lib/components/homepage/status/index.svelte";
  import Toggles from '#lib/components/toggles/index.svelte';

	import { createQuery } from '@tanstack/svelte-query'
  import { fetchPersonalData, type PersonalData } from "#lib/queries/personal.ts";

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

<header class="masthead">
  <Toggles />
</header>

<main class="cover">
  <div class="feature">
    <section class="portrait">
      <Avatar class="size-full rounded-none" style="view-transition-name: thomas-image">
        <AvatarImage src={thomasImage} />
        <AvatarFallback>TM</AvatarFallback>
      </Avatar>
      {#if personal.data?.status}
        <Status class="absolute top-3 right-3 size-6 rounded-full ring-4 ring-background" status={personal.data.status} />
      {/if}
    </section>

    <div>
      <h1>{m.thomas()}</h1>
      <p class="text-xl font-medium">{personal.data?.work[0].title}</p>
      <p class="text-muted-foreground">{personal.data?.location}</p>
      <a href="/about" class="byline">{m.AboutPage()}</a>
    </div>
  </div>

  <div class="colophon">
    <section class="min-w-0">
      <NowPlaying />
    </section>
    <section>
      <Socials socials={personal.data?.contact} />
    </section>
  </div>
</main>
