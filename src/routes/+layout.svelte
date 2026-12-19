<script lang="ts">
	import '../app.css';
  import thomasImage from '#lib/assets/images/thomas.jpg';

  import { LocaleWatcher } from "#lib/components/locale-watcher/index.ts";
  import { ThemeWatcher } from "#lib/components/theme-watcher/index.ts";
  import Sparkle from "#lib/components/sparkle/index.svelte";
  import StageBackdrop from "#lib/components/stage-backdrop/index.svelte";
  import { m } from '#lib/paraglide/messages.js';

  import { QueryClientProvider } from '@tanstack/svelte-query'

  import { browser, dev } from '$app/env';
  import { onNavigate } from '$app/navigation';

	const { data, children } = $props()

  if (dev && browser) {
    // @ts-ignore Just for dev
    window.__TANSTACK_QUERY_CLIENT__ = data.queryClient;
  }

  onNavigate((navigation) => {
    if (navigation.shallow && navigation.type === 'goto') return;
    if (!document.startViewTransition) return;

    return new Promise((resolve) => {
      document.startViewTransition(async () => {
        resolve();
        await navigation.complete;
      });
    });
  });
</script>

<svelte:head>
  <link data-testid="favicon" rel="icon" href={thomasImage} type="image/jpeg">
  <meta data-testid="meta-description" name="description" content={m.description()} />
</svelte:head>

<LocaleWatcher />
<ThemeWatcher />

<StageBackdrop />

<QueryClientProvider client={data.queryClient}>
  <div class="min-h-screen flex flex-col">
    <div class="flex flex-col flex-1 pb-10">
      {@render children?.()}
    </div>
    <footer class="mt-auto text-center text-xs min-w-36 max-w-screen-md mx-auto pb-5">
      <div class="flex items-center justify-center gap-2 text-idol-link" aria-hidden="true">
        <span class="idol-ribbon h-0.5 w-12 rounded-full"></span>
        <Sparkle shape="star" class="size-3" />
        <span class="idol-ribbon h-0.5 w-12 rounded-full -scale-x-100"></span>
      </div>
      <p class="mt-3 font-medium tracking-wide">
        {m.thomas()}@<a href="https://uchuu.dev" class="idol-link">{m.uchuu()}</a>
      </p>
    </footer>
  </div>
</QueryClientProvider>

