import { Elysia } from "elysia";
import { calendar } from "../../routes/api/[...slugs]/calendar";
import { listenbrainz } from "../../routes/api/[...slugs]/listenbrainz";
import { nowplaying } from "../../routes/api/[...slugs]/nowplaying";
import { personal } from "../../routes/api/[...slugs]/personal";

export const app = new Elysia({
  aot: false,
  normalize: "typebox",
  prefix: "/api",
})
  .use(personal)
  .use(listenbrainz)
  .use(nowplaying)
  .use(calendar);
