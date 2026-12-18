<script lang="ts">
	import { QueryClient, QueryClientProvider } from "@tanstack/svelte-query";
	import Page from "../routes/+page.svelte";
	import type { NowPlaying } from "#lib/queries/nowplaying.ts";
	import type { PersonalData } from "#lib/queries/personal.ts";

	const mockPersonalData: PersonalData = {
		name: "Thomas Moore",
		image: "https://example.com/image.jpg",
		status: "online",
		location: "Tokyo, Japan",
		contact: {
			email: "test@example.com",
			twitter: "https://twitter.com/test",
			github: "https://github.com/test",
		},
		work: [
			{
				company: "Test Company",
				date: "2024",
				description: "Test description",
				title: "Software Engineer",
				url: "https://example.com",
			},
		],
	};

	const queryClient = new QueryClient({
		defaultOptions: {
			queries: {
				retry: false,
			},
		},
	});
	queryClient.setQueryData(["personal"], mockPersonalData);
	const mockNowPlaying: NowPlaying = {
		source: "cider",
		nowPlaying: true,
		track: { name: "Test Track" },
		artists: [{ name: "Test Artist" }],
		album: { name: "Test Release" },
	};
	queryClient.setQueryData(["nowplaying"], mockNowPlaying);
</script>

<QueryClientProvider client={queryClient}>
	<Page />
</QueryClientProvider>
