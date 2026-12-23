<script lang="ts">
  import { m } from "#lib/paraglide/messages.js";
  import { baseLocale, extractLocaleFromUrl } from "#lib/paraglide/runtime.js";

  import { page } from "$app/state";

  interface Props {
    /** Which page's preview to describe. */
    name: "home" | "about" | "calendar";
  }

  const { name }: Props = $props();

  // Crawlers need absolute URLs, and a prerendered page doesn't know its own origin.
  const ORIGIN = "https://tomo.uchuu.dev";

  // The locale comes from the address, not the visitor's cookie: crawlers have no
  // cookies, and one address must always give the same preview.
  const locale = $derived(extractLocaleFromUrl(page.url.href) ?? baseLocale);

  // Fixed wording only. Other services keep copies of previews, so nothing live
  // (status, location, busy times) or from the query string belongs here.
  const preview = $derived.by(() => {
    const options = { locale };
    const site = `${m.thomas({}, options)}@${m.uchuu({}, options)}`;
    return {
      home: { path: "", title: site, description: m.preview_home_description({}, options) },
      about: {
        path: "/about",
        title: `${m.AboutPage({}, options)} | ${site}`,
        description: m.preview_about_description({}, options),
      },
      calendar: {
        path: "/calendar",
        title: `${m.calendar_title({}, options)} | ${site}`,
        description: m.calendar_select_day({}, options),
      },
    }[name];
  });
  const url = $derived(`${ORIGIN}${locale === baseLocale ? "" : `/${locale}`}${preview.path}`);
  // Drawn by scripts/og.ts.
  const image = $derived(`${ORIGIN}/og/${name}-${locale}.jpg`);
</script>

<svelte:head>
  <meta property="og:type" content="website" />
  <meta property="og:url" content={url === ORIGIN ? `${ORIGIN}/` : url} />
  <meta property="og:locale" content={locale === "ja" ? "ja_JP" : "en_GB"} />
  <meta property="og:title" content={preview.title} />
  <meta property="og:description" content={preview.description} />
  <meta property="og:image" content={image} />
  <meta property="og:image:type" content="image/jpeg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content={preview.title} />
  <meta name="twitter:card" content="summary_large_image" />
</svelte:head>
