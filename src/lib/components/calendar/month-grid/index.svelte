<script lang="ts" module>
  export interface MonthGridDay {
    date: Date;
    /** `YYYY-MM-DD`, unique per cell. */
    key: string;
    isCurrentMonth: boolean;
    /** Whether the calendar shows this day; the others are greyed out. */
    isVisible: boolean;
    isToday: boolean;
    isSelected: boolean;
    isBusy: boolean;
  }
</script>

<script lang="ts">
  import { m } from "#lib/paraglide/messages.js";
  import { formatLongDate, getWeekdayNames } from "#lib/calendar/format.ts";
  import { cn } from "#lib/utils.ts";

  interface Props {
    days: MonthGridDay[];
    locale: string;
    onselect: (date: Date) => void;
  }

  const { days, locale, onselect }: Props = $props();

  const weekdays = $derived(getWeekdayNames(locale));

  let grid = $state<HTMLElement>();

  const STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

  /** Arrow keys move focus between days, like a date picker; Tab still reaches every day that can be chosen. */
  function handleKeydown(event: KeyboardEvent) {
    const step = STEPS[event.key];
    if (!step || !grid) return;
    const buttons = [...grid.querySelectorAll<HTMLButtonElement>("button[data-day]:enabled")];
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const next = buttons[index + step];
    if (index === -1 || !next) return;
    event.preventDefault();
    next.focus();
  }
</script>

<div class="grid grid-cols-7 gap-1 sm:gap-1.5" bind:this={grid} onkeydown={handleKeydown} role="presentation">
  {#each weekdays as weekday (weekday.long)}
    <div class="py-2 text-center text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
      <abbr title={weekday.long} class="no-underline">{weekday.short}</abbr>
    </div>
  {/each}

  {#each days as day (day.key)}
    {@const label = formatLongDate(day.date, locale)}
    <button
      type="button"
      data-day={day.key}
      class={cn(
        "day group relative flex aspect-square cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-transparent p-1 transition-colors motion-reduce:transition-none",
        day.isBusy ? "day-busy" : "enabled:hover:bg-accent",
        !day.isVisible && "cursor-default opacity-40",
        day.isSelected && "border-primary",
      )}
      aria-label={day.isBusy ? m.calendar_day_busy({ date: label }) : label}
      aria-pressed={day.isSelected}
      disabled={!day.isVisible}
      aria-current={day.isToday ? "date" : undefined}
      onclick={() => onselect(day.date)}
    >
      <span
        class={cn(
          "grid size-7 place-items-center rounded-full text-sm tabular-nums",
          day.isCurrentMonth ? "font-medium text-foreground" : "text-muted-foreground",
          // Muted text is too faint on the hovered busy wash in dark mode.
          !day.isCurrentMonth && !day.isToday && "group-hover:text-foreground",
          day.isToday && "bg-primary font-extrabold text-primary-foreground",
        )}
      >
        {day.date.getDate()}
      </span>
      {#if day.isBusy}
        <span class="busy-dot mt-0.5 size-1.5 rounded-full" aria-hidden="true"></span>
      {/if}
    </button>
  {/each}
</div>

<style>
  /* Busy days: a pink wash with a dot in the AA link colour; free days stay clear. */
  .day-busy {
    background-color: color-mix(in srgb, var(--idol-pink) 30%, transparent);
  }
  .day-busy:hover {
    background-color: color-mix(in srgb, var(--idol-pink) 45%, transparent);
  }
  .busy-dot {
    background-color: var(--idol-link);
  }
  @media (forced-colors: active) {
    .day-busy {
      border-color: CanvasText;
      border-style: dashed;
    }
    .busy-dot {
      background-color: CanvasText;
    }
  }
</style>
