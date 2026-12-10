<script lang="ts">
  import { applyTheme, themeState } from "#lib/theme/index.ts";

  // Load the stored choice and follow the OS colour scheme for the lifetime
  // of the app. The inline script in `src/app.html` handles first paint.
  $effect(() => themeState.start());

  $effect(() => {
    applyTheme(themeState.resolved);
  });
</script>
