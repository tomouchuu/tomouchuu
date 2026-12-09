<script lang="ts">
	import Socials from "../lib/components/socials/index.svelte";

	const socials = {
		email: "thomas.moore@hey.com",
		twitter: "https://www.twitter.com/tomouchuu",
		github: "https://github.com/tomouchuu",
		instagram: "https://instagram.com/tomouchuu",
		applemusic: "https://itunes.apple.com/profile/tomouchuu",
		listenbrainz: "https://listenbrainz.org/user/tomouchuu/",
		discord: "discord:tomouchuu",
		youtube: "https://www.youtube.com/@Tomouchuu",
		twitch: "https://www.twitch.tv/tomouchuu",
		linkedin: "https://www.linkedin.com/in/thomas-moore-730226121/",
		cv: "https://tomo.uchuu.dev/thomas-moore-resume.pdf",
	};
</script>

<Socials {socials} />
