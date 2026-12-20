<script lang="ts">
  import { m } from "#lib/paraglide/messages.js";
  import { formatTimeZoneLabel, LONDON, TOKYO } from "#lib/calendar/dates.ts";

  interface Props {
    /** The zone times are shown in. */
    value: string;
    /** The viewer's own zone, offered alongside London and Tokyo. */
    browserZone?: string;
    onchange: (timeZone: string) => void;
  }

  const { value, browserZone, onchange }: Props = $props();

  const options = $derived.by(() => {
    const fixed = [
      { value: LONDON, label: m.calendar_timezone_london() },
      { value: TOKYO, label: m.calendar_timezone_tokyo() },
    ];
    const extra = [browserZone, value].filter(
      (zone, index, zones): zone is string =>
        !!zone && zones.indexOf(zone) === index && !fixed.some((option) => option.value === zone),
    );
    return [...extra.map((zone) => ({ value: zone, label: formatTimeZoneLabel(zone) })), ...fixed];
  });
</script>

<label class="inline-flex flex-wrap items-center justify-center gap-2 text-sm text-muted-foreground">
  {m.calendar_timezone_label()}
  <select
    {value}
    onchange={(event) => onchange(event.currentTarget.value)}
    class="glass-pill cursor-pointer rounded-full px-3 py-1.5 text-sm font-medium text-foreground"
  >
    {#each options as option (option.value)}
      <option value={option.value}>{option.label}</option>
    {/each}
  </select>
</label>
