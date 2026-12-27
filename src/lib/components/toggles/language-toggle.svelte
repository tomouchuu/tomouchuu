<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { getLocale, setLocale } from '#lib/paraglide/runtime.js';
  import Button from "#lib/components/ui/button/button.svelte";

  let locale = getLocale();

  const names = [m.language_en(), m.language_ja()];
  const [current, next] = locale === "ja" ? names.reverse() : names;

  const toggleLanguage = () => {
    if (locale === "ja") {
      setLocale("en");
    } else {
      setLocale("ja");
    }
  };
</script>

<Button
  class="cursor-pointer rounded-full! border-0! bg-transparent! shadow-none! hover:bg-accent! focus-visible:ring-ring!"
  onclick={toggleLanguage}
  size="icon"
  variant="outline"
  aria-label={m.language_toggle_label({ current, next })}
>
  {locale === "ja" ? "🇯🇵" : "🇬🇧"}
</Button>
