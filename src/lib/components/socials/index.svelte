<script lang="ts">
  import FileTextIcon from '@lucide/svelte/icons/file-text';
  import HeadphonesIcon from '@lucide/svelte/icons/headphones';
  import MailIcon from '@lucide/svelte/icons/mail';
  import MusicIcon from '@lucide/svelte/icons/music';
  import * as Icons from './icons/index.js';

  let { socials } = $props();
  let socialArray = Object.keys(socials ?? {}).map((key) => {
    const name = key;
    let href = socials[key];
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
        href = `mailto:${socials[key]}`;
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
  });
</script>

<div class="flex flex-wrap items-center justify-center gap-1 md:justify-end">
  {#each socialArray as social (social.name)}
    <a
      class={`grid size-10 place-items-center hover:bg-primary hover:text-primary-foreground socials ${social.name.toLowerCase()}`}
      href={social.href}
      rel="noopener noreferrer"
      target={social.name === "cv" ? "_blank" : undefined}
      title={social.title}
    >
      {#if social.Icon}
        <social.Icon class="size-5" />
      {:else}
        {social.name}
      {/if}
    </a>
  {/each}
</div>
