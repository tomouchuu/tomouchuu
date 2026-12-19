<script lang="ts">
  import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
  import MapPin from "@lucide/svelte/icons/map-pin";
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

<main class="m-auto w-full max-w-3xl px-4 py-8">
  <div class="console">
    <div class="rail">
      <div class="flex items-center gap-3 text-sm">
        {#if personal.data?.status}
          <Status class="presence" status={personal.data.status} />
        {/if}
        {#if personal.data?.location}
          <p class="flex items-center gap-2"><MapPin size={15} />{personal.data.location}</p>
        {/if}
      </div>
      <Toggles />
    </div>

    <section class="profile">
      <Avatar class="size-24 rounded-none sm:size-40" style="view-transition-name: thomas-image">
        <AvatarImage src={thomasImage} alt={m.thomas()} />
        <AvatarFallback>TM</AvatarFallback>
      </Avatar>
      <div>
        <h1 class="text-3xl font-bold tracking-tight sm:text-5xl">{m.thomas()}</h1>
        <p class="mt-1 text-muted-foreground sm:text-lg">{personal.data?.work[0].title}</p>
        <a href="/about" class="mt-4 inline-flex items-center gap-4 bg-primary px-3 py-2 text-sm font-bold text-card hover:underline sm:mt-6">
          {m.AboutPage()} <ArrowUpRight size={16} />
        </a>
      </div>
    </section>

    <section class="border-y bg-muted px-5 py-4 sm:px-8">
      <NowPlaying />
    </section>

    <section>
      <Socials socials={personal.data?.contact} />
    </section>
  </div>
</main>
