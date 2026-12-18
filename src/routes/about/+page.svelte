<script lang="ts">
  import thomasImage from '#lib/assets/images/thomas.jpg';
  import * as Breadcrumb from "#lib/components/ui/breadcrumb/index.js";
  import { Avatar, AvatarFallback, AvatarImage } from "#lib/components/ui/avatar/index.js";
  import { m } from "#lib/paraglide/messages.js";
  import Timeline from "#lib/components/about/timeline/index.svelte";
  import Toggles from '#lib/components/toggles/index.svelte';

  const inspirations = [
    { name: "Theo", href: "https://x.com/theo" },
    { name: "Kit Langton", href: "https://x.com/kitlangton" },
    { name: "Poteto", href: "https://x.com/poteto" },
    { name: "Thariq", href: "https://x.com/trq212" },
  ] as const;
</script>

{#snippet xLink(person: (typeof inspirations)[number])}
  <a class="underline" href={person.href} title={m.about_x_link_title({ name: person.name })}>{person.name}</a>
{/snippet}

<svelte:head>
  <title>{m.AboutPage()} | {m.thomas()}@{m.uchuu()}</title>
</svelte:head>

<main class="container max-w-5xl mx-auto p-5 pb-0 flex flex-col gap-4">
  <div class="flex items-center justify-between">
    <Breadcrumb.Root>
      <Breadcrumb.List>
        <Breadcrumb.Item>
          <Breadcrumb.Link href="/">{m.HomePage()}</Breadcrumb.Link>
        </Breadcrumb.Item>
        <Breadcrumb.Separator />
        <Breadcrumb.Item>
          <Breadcrumb.Page>{m.AboutPage()}</Breadcrumb.Page>
        </Breadcrumb.Item>
      </Breadcrumb.List>
    </Breadcrumb.Root>
    <Toggles />
  </div>

  <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
    <section class="relative">
      <Avatar class="hidden sm:block w-40 h-40 sm:float-right sm:ml-4 mb-4 lg:w-48 lg:h-48" style="view-transition-name: thomas-image">
        <AvatarImage src={thomasImage} />
        <AvatarFallback>TM</AvatarFallback>
      </Avatar>
      <p>{m.about_p1()}</p>
      <p class="my-4">{m.about_p2()}</p>
      <p class="my-4">{m.about_p3()}</p>
      <p class="my-4">
        {m.about_p4_before()}{@render xLink(inspirations[0])}{m.about_p4_separator()}{@render xLink(inspirations[1])}{m.about_p4_separator()}{@render xLink(inspirations[2])}{m.about_p4_and()}{@render xLink(inspirations[3])}{m.about_p4_after()}
      </p>
      <p class="my-4">{m.about_p5()}</p>
      <p class="my-4">
        {m.about_p6_before()}<a class="underline" href="https://tomestone.gg/character/16899179/tomo-uchuu" title="Tomo's FF14 character">{m.about_p6_link()}</a>{m.about_p6_after()}
      </p>
      <p class="my-4">
        {m.about_p7_before()}<em>{m.about_p7_emphasis()}</em>{m.about_p7_after()}
      </p>
    </section>

    <section>
      <Timeline />
    </section>
  </div>
</main>
