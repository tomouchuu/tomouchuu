<script lang="ts">
  import thomasImage from '#lib/assets/images/thomas.jpg';
  import * as Breadcrumb from "#lib/components/ui/breadcrumb/index.js";
  import { Avatar, AvatarFallback, AvatarImage } from "#lib/components/ui/avatar/index.js";
  import { m } from "#lib/paraglide/messages.js";
  import SocialPreview from "#lib/components/social-preview/index.svelte";
  import Sparkle from "#lib/components/sparkle/index.svelte";
  import Timeline from "#lib/components/about/timeline/index.svelte";
  import Toggles from '#lib/components/toggles/index.svelte';

  const { data } = $props();

  const inspirations = [
    { name: "Theo", href: "https://x.com/theo" },
    { name: "Kit Langton", href: "https://x.com/kitlangton" },
    { name: "Poteto", href: "https://x.com/poteto" },
    { name: "Thariq", href: "https://x.com/trq212" },
  ] as const;
</script>

{#snippet xLink(person: (typeof inspirations)[number])}
  <a class="idol-link" href={person.href} title={m.about_x_link_title({ name: person.name })}>{person.name}</a>
{/snippet}

<svelte:head>
  <title>{m.AboutPage()} | {m.thomas()}@{m.uchuu()}</title>
</svelte:head>

<SocialPreview name="about" />

<main class="container max-w-5xl mx-auto p-5 pb-10 flex flex-col gap-4">
  <div class="flex items-center justify-between">
    <Breadcrumb.Root class="glass-pill rounded-full px-4 py-2">
      <Breadcrumb.List class="font-medium">
        <Breadcrumb.Item>
          <Breadcrumb.Link href="/" class="rounded-sm hover:text-idol-link">{m.HomePage()}</Breadcrumb.Link>
        </Breadcrumb.Item>
        <Breadcrumb.Separator class="text-idol-link"><Sparkle class="size-2.5" /></Breadcrumb.Separator>
        <Breadcrumb.Item>
          <Breadcrumb.Page>{m.AboutPage()}</Breadcrumb.Page>
        </Breadcrumb.Item>
      </Breadcrumb.List>
    </Breadcrumb.Root>
    <Toggles />
  </div>

  <div class="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 mt-2 items-start">
    <section class="glass-card relative rounded-3xl p-6 sm:p-8 leading-relaxed">
      <Sparkle class="absolute -top-3 -left-2 size-7 text-idol-pink drop-shadow-sm" />
      <Sparkle shape="star" class="absolute -bottom-2 -right-2 hidden size-5 text-idol-lilac drop-shadow-sm md:block" />
      <div class="portrait-ring hidden sm:block sm:float-right sm:ml-5 mb-4 rounded-full p-1" style="view-transition-name: thomas-image">
        <Avatar class="w-36 h-36 lg:w-40 lg:h-40 border-4 border-(--ring-inner)">
          <AvatarImage src={thomasImage} alt={m.thomas()} />
          <AvatarFallback>TM</AvatarFallback>
        </Avatar>
      </div>
      <p>{m.about_p1()}</p>
      <p class="my-4">{m.about_p2()}</p>
      <p class="my-4">{m.about_p3()}</p>
      <p class="my-4">
        {m.about_p4_before()}{@render xLink(inspirations[0])}{m.about_p4_separator()}{@render xLink(inspirations[1])}{m.about_p4_separator()}{@render xLink(inspirations[2])}{m.about_p4_and()}{@render xLink(inspirations[3])}{m.about_p4_after()}
      </p>
      <p class="my-4">{m.about_p5()}</p>
      <p class="my-4">
        {m.about_p6_before()}<a class="idol-link" href="https://tomestone.gg/character/16899179/tomo-uchuu" title={m.about_p6_link_title()}>{m.about_p6_link()}</a>{m.about_p6_after()}
      </p>
      <p class="my-4">
        {m.about_p7_before()}<em>{m.about_p7_emphasis()}</em>{m.about_p7_after()}
      </p>
    </section>

    <section class="glass-card relative rounded-3xl p-6 sm:p-8">
      <Sparkle class="absolute -top-2.5 -right-2 size-6 text-idol-blue drop-shadow-sm" />
      <Timeline initialWork={data?.work} />
    </section>
  </div>
</main>

<style>
  .portrait-ring {
    background-image: conic-gradient(
      from 200deg,
      var(--idol-pink),
      var(--idol-lilac),
      var(--idol-blue),
      var(--idol-lilac),
      var(--idol-pink)
    );
    box-shadow: 0 14px 30px -14px color-mix(in srgb, var(--idol-lilac) 80%, transparent);
  }
</style>
