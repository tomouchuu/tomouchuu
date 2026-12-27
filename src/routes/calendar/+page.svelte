<script lang="ts">
  import { createQuery } from "@tanstack/svelte-query";
  import { MediaQuery } from "svelte/reactivity";

  import * as Breadcrumb from "#lib/components/ui/breadcrumb/index.js";
  import DayDetails from "#lib/components/calendar/day-details/index.svelte";
  import DayDrawer from "#lib/components/calendar/day-drawer/index.svelte";
  import MonthGrid, { type MonthGridDay } from "#lib/components/calendar/month-grid/index.svelte";
  import MonthNav from "#lib/components/calendar/month-nav/index.svelte";
  import TimezoneSelect from "#lib/components/calendar/timezone-select/index.svelte";
  import SocialPreview from "#lib/components/social-preview/index.svelte";
  import Sparkle from "#lib/components/sparkle/index.svelte";
  import Toggles from "#lib/components/toggles/index.svelte";
  import {
    formatMonthQuery,
    getDateKey,
    getDaysInMonth,
    getMonthRange,
    getSlotsForDay,
    getVisibleDates,
    getVisibleMonths,
    isSameDay,
    isVisibleDay,
    LONDON,
    MONTH_PARAM,
    parseMonthQuery,
    parseTimezoneQuery,
    TIMEZONE_ALIAS_PARAM,
    TIMEZONE_PARAM,
  } from "#lib/calendar/dates.ts";
  import { formatLongDate, formatMonthYear, formatShortDate } from "#lib/calendar/format.ts";
  import { m } from "#lib/paraglide/messages.js";
  import { getLocale } from "#lib/paraglide/runtime.js";
  import { CalendarLoadError, fetchCalendarSlots } from "#lib/queries/calendar.ts";

  import { goto } from "$app/navigation";
  import { page } from "$app/state";

  const { data }: { data: { today: string } } = $props();

  // Switching language reloads the page, so the locale is fixed for its lifetime.
  const locale = getLocale();

  // The viewer's own zone is only known in the browser; until then (and on the
  // server) times default to London.
  let browserZone = $state<string>();
  $effect(() => {
    browserZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  });

  const viewerTimezone = $derived(parseTimezoneQuery(page.url.searchParams) ?? browserZone ?? LONDON);

  // The latest date the API has answered with, because a page left open overnight has yesterday's.
  // It never goes back: the month decides what is asked for, so the two could change each other forever.
  let answeredToday = $state("");
  const today = $derived(answeredToday > data.today ? answeredToday : data.today);

  // A link to a month that isn't shown opens the current one.
  const months = $derived(getVisibleMonths(getVisibleDates(today), viewerTimezone));
  const currentMonth = $derived.by(() => {
    const asked = parseMonthQuery(page.url.searchParams.get(MONTH_PARAM));
    return asked && asked >= months.first && asked <= months.last ? asked : months.first;
  });
  const range = $derived(getMonthRange(currentMonth));

  const slotsQuery = createQuery(() => ({
    queryKey: ["calendar", range.start, range.end],
    queryFn: () => fetchCalendarSlots(range),
    // Matches the server's cache; the server already retries Fastmail.
    staleTime: 60_000,
    retry: false,
  }));
  $effect(() => {
    const answer = slotsQuery.data?.today;
    if (answer && answer > answeredToday) answeredToday = answer;
  });

  let selectedDate = $state<Date | null>(null);
  let drawerOpen = $state(false);

  // The sidebar shows the selected day from `md` up; below that it opens in a drawer.
  const desktop = new MediaQuery("min-width: 48rem");
  $effect(() => {
    if (desktop.current) drawerOpen = false;
  });

  const slots = $derived(slotsQuery.data?.slots ?? []);
  // The answer's own date: its busy times only cover the dates that count from it.
  const visible = $derived(getVisibleDates(slotsQuery.data?.today ?? today));
  const gridDays = $derived(getDaysInMonth(currentMonth));
  // Only a day in the grid: the busy times of any other day are not loaded, so it would look free.
  const shownDate = $derived(
    gridDays.find(({ date }) => selectedDate && isSameDay(date, selectedDate) && isVisibleDay(date, visible, viewerTimezone))?.date ?? null,
  );

  // Changing month can take the day away; coming back must not open its drawer again.
  $effect(() => {
    if (!shownDate) drawerOpen = false;
  });

  const days = $derived(
    gridDays.map(({ date, isCurrentMonth }): MonthGridDay => {
      const key = getDateKey(date);
      const isVisible = isVisibleDay(date, visible, viewerTimezone);
      return {
        date,
        key,
        isCurrentMonth,
        isVisible,
        isToday: key === visible.first,
        isSelected: shownDate !== null && isSameDay(date, shownDate),
        isBusy: isVisible && getSlotsForDay(slots, date, viewerTimezone).length > 0,
      };
    }),
  );

  const selectedSlots = $derived(shownDate ? getSlotsForDay(slots, shownDate, viewerTimezone) : []);

  function updateCalendarUrl({
    monthDate = currentMonth,
    timeZone = viewerTimezone,
    replace = false,
  }: { monthDate?: Date; timeZone?: string; replace?: boolean } = {}) {
    const url = new URL(page.url.href);
    url.searchParams.set(MONTH_PARAM, formatMonthQuery(monthDate));
    url.searchParams.set(TIMEZONE_PARAM, timeZone);
    url.searchParams.delete(TIMEZONE_ALIAS_PARAM);

    void goto(`${url.pathname}${url.search}${url.hash}`, {
      // Keep focus and scroll where they are (e.g. on the next-month button).
      reset: false,
      replace,
    });
  }

  function changeTimezone(timeZone: string) {
    // The new zone can have an earlier last month.
    const { last } = getVisibleMonths(getVisibleDates(today), timeZone);
    updateCalendarUrl({ timeZone, monthDate: currentMonth > last ? last : currentMonth, replace: true });
  }

  const showMonth = (offset: number) =>
    updateCalendarUrl({
      monthDate: new Date(currentMonth.getFullYear(), currentMonth.getMonth() + offset, 1),
    });

  function selectDay(date: Date) {
    selectedDate = date;
    drawerOpen = !desktop.current;
  }
</script>

<svelte:head>
  <title>{m.calendar_title()} | {m.thomas()}@{m.uchuu()}</title>
</svelte:head>

<SocialPreview name="calendar" />

<main class="container max-w-5xl mx-auto p-5 pb-10 flex flex-col gap-4">
  <div class="flex items-center justify-between gap-3">
    <Breadcrumb.Root class="glass-pill rounded-full px-4 py-2">
      <Breadcrumb.List class="font-medium">
        <Breadcrumb.Item>
          <Breadcrumb.Link href="/" class="rounded-sm hover:text-idol-link">{m.HomePage()}</Breadcrumb.Link>
        </Breadcrumb.Item>
        <Breadcrumb.Separator class="text-idol-link"><Sparkle class="size-2.5" /></Breadcrumb.Separator>
        <Breadcrumb.Item>
          <Breadcrumb.Page>{m.CalendarPage()}</Breadcrumb.Page>
        </Breadcrumb.Item>
      </Breadcrumb.List>
    </Breadcrumb.Root>
    <Toggles />
  </div>

  <header class="glass-card relative mt-2 flex flex-col items-center gap-3 rounded-3xl p-5 text-center sm:p-6">
    <Sparkle class="absolute -top-3 -left-2 size-7 text-idol-pink drop-shadow-sm" />
    <h1 class="idol-title text-2xl font-extrabold tracking-wide sm:text-3xl">{m.calendar_title()}</h1>
    <TimezoneSelect
      value={viewerTimezone}
      {browserZone}
      onchange={changeTimezone}
    />
  </header>

  <div class="grid grid-cols-1 items-start gap-4 md:grid-cols-[1fr_20rem] md:gap-6">
    <section class="glass-card relative flex flex-col gap-4 rounded-3xl p-3 sm:p-5" aria-busy={slotsQuery.isPending}>
      <Sparkle shape="star" class="absolute -right-2 -bottom-2 hidden size-5 text-idol-lilac drop-shadow-sm md:block" />
      <MonthNav
        label={formatMonthYear(currentMonth, locale)}
        onprevious={currentMonth > months.first ? () => showMonth(-1) : undefined}
        onnext={currentMonth < months.last ? () => showMonth(1) : undefined}
      />

      {#if slotsQuery.isPending}
        <p class="py-16 text-center text-muted-foreground" role="status">{m.calendar_loading()}</p>
      {:else if slotsQuery.isError}
        <div class="flex flex-col items-center gap-2 py-14 text-center" role="alert">
          <p class="font-extrabold text-destructive">{m.calendar_error()}</p>
          {#if slotsQuery.error instanceof CalendarLoadError}
            <p class="text-sm text-muted-foreground" lang="en">{slotsQuery.error.message}</p>
          {/if}
          <button
            type="button"
            class="glass-pill mt-2 cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium hover:bg-accent"
            onclick={() => slotsQuery.refetch()}
          >
            {m.calendar_retry()}
          </button>
        </div>
      {:else}
        <MonthGrid {days} {locale} onselect={selectDay} />
      {/if}
    </section>

    <aside class="hidden md:block md:sticky md:top-4" aria-live="polite">
      {#if shownDate && slotsQuery.isSuccess}
        <div class="glass-card rounded-3xl p-5">
          <h3 class="mb-4 text-base font-extrabold">{formatLongDate(shownDate, locale)}</h3>
          <DayDetails slots={selectedSlots} {locale} timeZone={viewerTimezone} />
        </div>
      {:else}
        <div class="glass-card flex min-h-50 items-center justify-center rounded-3xl p-5 text-center text-sm text-muted-foreground">
          <p>{m.calendar_select_day()}</p>
        </div>
      {/if}
    </aside>
  </div>
</main>

{#if shownDate && slotsQuery.isSuccess}
  <DayDrawer
    open={drawerOpen}
    title={formatLongDate(shownDate, locale)}
    label={m.calendar_availability_for({ date: formatShortDate(shownDate, locale) })}
    onclose={() => (drawerOpen = false)}
  >
    <DayDetails slots={selectedSlots} {locale} timeZone={viewerTimezone} />
  </DayDrawer>
{/if}
