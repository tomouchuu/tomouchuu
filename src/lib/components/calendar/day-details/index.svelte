<script lang="ts">
  import { m } from "#lib/paraglide/messages.js";
  import type { TimeSlot } from "#lib/calendar/dates.ts";
  import { formatTime } from "#lib/calendar/format.ts";

  interface Props {
    /** The day's busy slots, as returned by `getSlotsForDay`. */
    slots: TimeSlot[];
    locale: string;
    timeZone: string;
  }

  const { slots, locale, timeZone }: Props = $props();
</script>

{#if slots.length > 0}
  <ul class="flex flex-col gap-2">
    <!-- No key: two bookings can have identical times. -->
    {#each slots as slot}
      <li class="flex items-center justify-between gap-3 rounded-2xl border border-(--glass-border) bg-(--glass-strong) px-3.5 py-2.5">
        <span class="font-medium tabular-nums">
          {#if slot.allDay}
            {m.calendar_all_day()}
          {:else}
            {formatTime(slot.start, locale, timeZone)} &ndash; {formatTime(slot.end, locale, timeZone)}
          {/if}
        </span>
        <span class="busy-badge rounded-full px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider">
          {m.calendar_busy()}
        </span>
      </li>
    {/each}
  </ul>
{:else}
  <p class="text-muted-foreground">{m.calendar_no_busy()}</p>
{/if}

<style>
  .busy-badge {
    color: var(--idol-link);
    background-color: color-mix(in srgb, var(--idol-pink) 28%, transparent);
  }
  @media (forced-colors: active) {
    .busy-badge {
      border: 1px solid CanvasText;
    }
  }
</style>
