<script lang="ts">
	import Socials from "../lib/components/socials/index.svelte";

	// Mounts Socials with `undefined`, then passes the socials once `later`
	// resolves: how the home page feeds it from the `personal` query.
	let { later }: { later: Promise<Record<string, string>> } = $props();

	let socials = $state<Record<string, string> | undefined>();
	$effect(() => {
		void later.then((value) => (socials = value));
	});
</script>

<Socials {socials} />
