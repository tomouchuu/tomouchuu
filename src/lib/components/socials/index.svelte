<style>
  /* Each brand has a light-theme tone (>= 4.2:1 on the card) and a brighter
     night tone (>= 4.5:1 on the indigo card). Hover floods the chip with it. */
  .socials {
    --tone: var(--brand);
    --on-tone: #ffffff;
    color: var(--tone);
    transition:
      background-color 0.7s,
      color 0.7s,
      translate 0.3s,
      box-shadow 0.3s;
  }
  :global(.dark) .socials {
    --tone: var(--brand-night);
    --on-tone: #17112f;
  }
  .socials:hover {
    background-color: var(--tone);
    border-color: var(--tone);
    color: var(--on-tone) !important;
    box-shadow: 0 10px 24px -10px var(--tone);
    transition:
      background-color 0.3s,
      color 0.3s,
      translate 0.3s,
      box-shadow 0.3s;
  }
  @media (prefers-reduced-motion: no-preference) {
    .socials:hover {
      translate: 0 -3px;
    }
  }

  .socials.twitter {
    --brand: #1877c2;
    --brand-night: #8ccbf9;
  }
  .socials.instagram {
    --brand: #3f729b;
    --brand-night: #9cc6e6;
  }
  .socials.discord {
    --brand: #5266c9;
    --brand-night: #b0bdf7;
  }
  .socials.email {
    --brand: #d42a20;
    --brand-night: #ffa8a1;
  }
  .socials.youtube {
    --brand: #d90000;
    --brand-night: #ffa3a3;
  }
  .socials.twitch {
    --brand: #6441a5;
    --brand-night: #cbb2f7;
  }
  .socials.letterboxd {
    --brand: #202830;
    --brand-night: #c3cfdc;
  }
  .socials.linkedin {
    --brand: #0077b5;
    --brand-night: #7fcaf0;
  }
  .socials.listenbrainz {
    --brand: #b5501c;
    --brand-night: #f7b389;
  }
  .socials.applemusic {
    --brand: #d81e45;
    --brand-night: #ffa5b7;
  }
  .socials.cv,
  .socials.github {
    --brand: #2a2250;
    --brand-night: #f5f1ff;
  }
</style>

<script lang="ts">
  import FileTextIcon from '@lucide/svelte/icons/file-text';
  import HeadphonesIcon from '@lucide/svelte/icons/headphones';
  import MailIcon from '@lucide/svelte/icons/mail';
  import MusicIcon from '@lucide/svelte/icons/music';
  import * as Icons from './icons/index.js';

  let { socials }: { socials?: Record<string, string> } = $props();

  // Derived, not computed once: the home page passes `undefined` until the
  // `personal` query resolves, and the list must fill in when it does.
  const socialArray = $derived(Object.entries(socials ?? {}).map(([key, value]) => {
    const name = key;
    let href = value;
    let title = `Find me on ${name}`;

    switch (name) {
      case "applemusic":
        title = "Apple Music";
        break;

      case "listenbrainz":
        title = "Find me on ListenBrainz";
        break;

      case "cv":
        title = "My CV";
        break;

      case "email":
        href = `mailto:${value}`;
        title = "Email me";
        break;

      default:
        break;
    }

    const iconName = name.charAt(0).toUpperCase() + name.slice(1) as keyof typeof Icons;
    let Icon = (Icons[iconName] as any) || null;

    if (Icon === null) {
      switch (name) {
        case "cv":
          Icon = FileTextIcon;
          break;
        case "email":
          Icon = MailIcon;
          break;
        case "listenbrainz":
          Icon = HeadphonesIcon;
          break;
        case "applemusic":
          Icon = MusicIcon;
          break;
        default:
          Icon = null;
      }
    }

    return {
      name,
      href,
      title,
      Icon
    }
  }));
</script>

<div class="flex flex-row flex-wrap justify-center items-center gap-2.5 sm:gap-4">
  {#each socialArray as social (social.name)}
    <a
      class={`glass-pill inline-table rounded-full p-2.5 sm:p-3 socials ${social.name.toLowerCase()}`}
      href={social.href}
      rel="noopener noreferrer"
      target={social.name === "cv" ? "_blank" : undefined}
      title={social.title}
    >
      {#if social.Icon}
        <social.Icon class="size-5 sm:size-6" />
      {:else}
        {social.name}
      {/if}
    </a>
  {/each}
</div>
