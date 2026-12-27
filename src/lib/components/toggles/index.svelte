<script lang="ts">
  import { m } from "#lib/paraglide/messages.js";
  import * as ButtonGroup from "#lib/components/ui/button-group/index.js";
  import ThemeToggle from "#lib/components/toggles/theme-toggle.svelte";
  import LanguageToggle from "#lib/components/toggles/language-toggle.svelte";
</script>

<ButtonGroup.Root
  orientation="horizontal"
  aria-label={m.toggles_label()}
  class="cursor-pointer glass-pill rounded-full p-1 gap-1"
>
  <ThemeToggle />
  <LanguageToggle />
</ButtonGroup.Root>
