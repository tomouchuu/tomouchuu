<script lang="ts">
  import { getLocale } from "#lib/paraglide/runtime.js";

  // Prerendered pages (e.g. /about) ship as base-locale HTML with
  // `<html lang="en">`; the real locale comes from the PARAGLIDE_LOCALE cookie
  // in the browser. Mirror it onto <html lang>. Switching language reloads
  // the page (Paraglide's setLocale), so this runs again on every switch.
  $effect(() => {
    document.documentElement.lang = getLocale();
  });
</script>
