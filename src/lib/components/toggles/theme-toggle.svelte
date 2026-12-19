<script lang="ts">
  import SunIcon from "@lucide/svelte/icons/sun";
  import MoonIcon from "@lucide/svelte/icons/moon";
  import MonitorIcon from "@lucide/svelte/icons/monitor";

  import { Button } from "#lib/components/ui/button/index.js";
  import { m } from "#lib/paraglide/messages.js";
  import { nextThemePreference, themeState } from "#lib/theme/index.ts";
  import type { ThemePreference } from "#lib/theme/index.ts";

  const themeNames: Record<ThemePreference, () => string> = {
    light: () => m.theme_light(),
    dark: () => m.theme_dark(),
    system: () => m.theme_system()
  };

  const current = $derived(themeState.preference);
  const next = $derived(nextThemePreference(current));
  const label = $derived(
    m.theme_toggle_label({ current: themeNames[current](), next: themeNames[next]() })
  );
</script>

<Button
  variant="outline"
  size="icon"
  onclick={() => themeState.setPreference(next)}
  class="cursor-pointer rounded-full! border-0! bg-transparent! shadow-none! hover:bg-accent! focus-visible:ring-ring!"
  aria-label={label}
  title={label}
  data-theme-preference={current}
>
  {#if current === "light"}
    <SunIcon class="h-[1.2rem] w-[1.2rem]" aria-hidden="true" />
  {:else if current === "dark"}
    <MoonIcon class="h-[1.2rem] w-[1.2rem]" aria-hidden="true" />
  {:else}
    <MonitorIcon class="h-[1.2rem] w-[1.2rem]" aria-hidden="true" />
  {/if}
</Button>
