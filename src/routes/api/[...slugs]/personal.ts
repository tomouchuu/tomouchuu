import { Elysia } from "elysia";

const discordId = "105753535659921408";
/** Give up on Lanyard after this long, so the hardcoded data isn't held up. */
const LANYARD_TIMEOUT_MS = 3_000;

export type DiscordStatus = "online" | "idle" | "dnd" | "offline";

export type DiscordPresence = {
  image?: string;
  status?: DiscordStatus;
  /** Just the place, such as `Tokyo`; the page adds the words around it. */
  location?: string;
};

const discordStatuses: readonly string[] = ["online", "idle", "dnd", "offline"];

/**
 * Fetches Discord presence from Lanyard. Never throws: any failure (network error, timeout,
 * non-OK response, `success: false`, missing fields) yields an empty presence so
 * the hardcoded profile data can still be served.
 */
export async function fetchDiscordPresence(): Promise<DiscordPresence> {
  try {
    const response = await fetch(`https://api.lanyard.rest/v1/users/${discordId}`, {
      signal: AbortSignal.timeout(LANYARD_TIMEOUT_MS),
    });
    if (!response.ok) {
      return {};
    }

    const body = await response.json();
    if (!body?.success || !body.data) {
      return {};
    }

    const { data } = body;
    const avatar = data.discord_user?.avatar;
    const status = data.discord_status;
    const location = data.kv?.location;

    return {
      image: typeof avatar === "string" && avatar
        ? `https://cdn.discordapp.com/avatars/${discordId}/${avatar}.webp?size=256`
        : undefined,
      status: typeof status === "string" && discordStatuses.includes(status)
        ? (status as DiscordStatus)
        : undefined,
      location: typeof location === "string" && location ? location : undefined,
    };
  } catch {
    return {};
  }
}

export const personal = new Elysia({
  aot: false,
  normalize: "typebox",
  prefix: "/personal",
}).get("/", async () => {
  const { image, status, location } = await fetchDiscordPresence();

  return {
    name: "Thomas Moore",
    image,
    status,
    location,
    contact: {
      email: "thomas.moore@hey.com",
      twitter: "https://www.twitter.com/tomouchuu",
      github: "https://github.com/tomouchuu",
      instagram: "https://instagram.com/tomouchuu",
      applemusic: "https://itunes.apple.com/profile/tomouchuu",
      listenbrainz: "https://listenbrainz.org/user/tomouchuu/",
      letterboxd: "https://letterboxd.com/tomouchuu/",
      discord: "discord:tomouchuu",
      youtube: "https://www.youtube.com/@Tomouchuu",
      twitch: "https://www.twitch.tv/tomouchuu",
      linkedin: "https://www.linkedin.com/in/thomas-moore-730226121/",
    },
    work: [
      {
        company: "Web Security",
        date: "March 2022 - Current",
        description: "Using EmberJS (plus a bit of Lit and React), building out tools to help analysts triage and investigate threats against their organisation.",
        title: "UI Engineer",
        url: "",
      },
      {
        company: "Essex County Council",
        date: "November 2020 - February 2022",
        description:
          "Working within the Product team of Service Transformation with the aim to build and use new tools to change the way the council operates to be better for staff and residents.",
        title: "Frontend Web Developer",
        url: "https://www.essex.gov.uk",
      },
      {
        company: "reed.co.uk",
        date: "September 2016 - November 2020",
        description:
          "Originally a junior full-stack developer, then transitioned into a frontend only role. We used Razor & Knockout for legacy code and were moving to React for new projects.",
        title: "Software Development Engineer",
        url: "https://www.reed.co.uk",
      },
      {
        company: "Ahead4",
        date: "May 2012 - September 2016",
        description:
          "I handled a lot of the front end tasks such as slicing sites and some back end tasks using PHP and MySQL to integrate designs into our custom CMS, Wordpress or a bespoke control panel depending on the client.",
        title: "Web Developer",
        url: "https://www.ahead4.com",
      },
      {
        company: "Progressive Marketing / DB Training",
        date: "September 2011 - May 2012",
        description:
          "As an apprentice, I was learning key skills to build websites from a Designer's PSDs to create a static website for projects. I wasn't on any customer projects but was able to compare my work to the other apprentices in the class and consistently ranked in the top 3.",
        title: "Apprentice Web Developer",
        url: "",
      },
    ],
  };
});
