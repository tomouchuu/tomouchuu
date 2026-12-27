<script lang="ts">
  import thomasImage from "#lib/assets/images/thomas.jpg";
  import { Avatar, AvatarFallback, AvatarImage } from "#lib/components/ui/avatar/index.js";
  import { m } from '#lib/paraglide/messages.js';

  import NowPlaying from "#lib/components/homepage/now-playing/index.svelte";
  import SocialPreview from "#lib/components/social-preview/index.svelte";
  import Socials from "#lib/components/socials/index.svelte";
  import Sparkle from "#lib/components/sparkle/index.svelte";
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

  // Shared by the About and Calendar links so both pills look and behave the same.
  const pageLinkClass =
    "page-link glass-pill group inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-5 py-2 font-medium transition-transform hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0";
</script>

<svelte:head>
  <title>{m.thomas()}@{m.uchuu()}</title>
</svelte:head>

<SocialPreview name="home" />

<div class="container max-w-5xl mx-auto p-5 pb-0 flex flex-col gap-4">
  <div class="flex items-center justify-between">
    <div class="flex-1"></div>
    <Toggles />
  </div>
</div>

<main class="container max-w-3xl mx-auto px-5 md:px-0 py-4 short:py-1 min-h-full flex flex-1 flex-col justify-center items-center text-center">
  <section class="relative">
    <!-- Halo and glints around the portrait: decoration only. -->
    <div class="halo" aria-hidden="true"></div>
    <Sparkle class="sparkle absolute -top-2 left-3 size-7 text-idol-pink" style="--delay: 0s" />
    <Sparkle class="sparkle absolute top-16 -left-7 size-4 text-idol-blue" style="--delay: 1.2s" />
    <Sparkle shape="star" class="sparkle absolute bottom-8 -right-6 size-5 text-idol-lilac" style="--delay: 0.6s" />
    <Sparkle class="sparkle absolute bottom-1 left-6 size-3 text-idol-blue" style="--delay: 2s" />

    <div class="portrait-ring relative rounded-full p-1.5 mb-4 short:mb-3" style="view-transition-name: thomas-image">
      <Avatar class="size-40 sm:size-64 short:size-36 border-4 border-(--ring-inner)">
        <AvatarImage src={thomasImage} alt={m.thomas()} />
        <AvatarFallback>TM</AvatarFallback>
      </Avatar>
    </div>
    {#if personal.data?.status}
      <Status class="absolute top-5 right-1/9" status={personal.data.status} />
    {/if}
  </section>

  <h1 class="idol-title text-4xl sm:text-5xl font-extrabold tracking-tight mb-2 pb-1">{m.thomas()}</h1>
  <div class="idol-ribbon h-1 w-24 rounded-full mb-3" aria-hidden="true"></div>
  <p class="text-lg font-medium">{personal.data?.work[0].title}</p>
  <p class="text-lg text-muted-foreground">{personal.data?.location && m.current_location({ location: personal.data.location })}</p>

  <div class="mt-4 sm:mt-5 short:mt-3 flex flex-nowrap justify-center items-center gap-3 sm:gap-4 text-sm">
    <a href="/about" class={pageLinkClass}>
      <Sparkle class="size-3 text-idol-link" />
      {m.AboutPage()}
      <Sparkle class="size-3 text-idol-link" />
    </a>
    <a href="/calendar" class={pageLinkClass}>
      <Sparkle class="size-3 text-idol-link" />
      {m.CalendarPage()}
      <Sparkle class="size-3 text-idol-link" />
    </a>
  </div>

  <section class="w-full max-w-md mt-5 sm:mt-6 short:mt-4 mb-4 short:mb-2">
    <NowPlaying />
  </section>

  <section class="w-full mt-1">
    <Socials socials={personal.data?.contact} />
  </section>
</main>

<style>
  .halo {
    position: absolute;
    inset: -2.5rem;
    border-radius: 9999px;
    background-image: radial-gradient(
      closest-side,
      color-mix(in srgb, var(--idol-pink) 55%, transparent),
      color-mix(in srgb, var(--idol-lilac) 30%, transparent) 55%,
      transparent
    );
    filter: blur(8px);
  }
  .portrait-ring {
    --angle: 0deg;
    background-image: conic-gradient(
      from var(--angle),
      var(--idol-pink),
      var(--idol-lilac),
      var(--idol-blue),
      var(--idol-lilac),
      var(--idol-pink)
    );
    box-shadow:
      0 18px 44px -16px color-mix(in srgb, var(--idol-lilac) 80%, transparent),
      0 0 0 1px var(--glass-border);
  }
  @property --angle {
    syntax: "<angle>";
    inherits: false;
    initial-value: 0deg;
  }
  .page-link:hover {
    box-shadow:
      var(--glass-shadow),
      0 0 0 2px color-mix(in srgb, var(--idol-pink) 70%, transparent);
  }

  @media (prefers-reduced-motion: no-preference) {
    .halo {
      animation: halo-pulse 5s ease-in-out infinite;
    }
    .portrait-ring {
      animation: ring-spin 14s linear infinite;
    }
    section :global(.sparkle) {
      animation: sparkle-twinkle 3.6s ease-in-out var(--delay, 0s) infinite;
    }
  }
  @keyframes halo-pulse {
    0%,
    100% {
      opacity: 0.7;
      scale: 0.96;
    }
    50% {
      opacity: 1;
      scale: 1.05;
    }
  }
  @keyframes ring-spin {
    to {
      --angle: 360deg;
    }
  }
  @keyframes sparkle-twinkle {
    0%,
    100% {
      opacity: 0.45;
      scale: 0.8;
    }
    50% {
      opacity: 1;
      scale: 1.15;
    }
  }
</style>
