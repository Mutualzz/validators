import z from "zod";
import { zSnowflake } from "./reusables/snowflake";

export const MAX_LINKS_PER_RESOLVE = 25;

export const validateLinksResolveBody = z.object({
  postIds: z.array(zSnowflake).max(MAX_LINKS_PER_RESOLVE),
  usernames: z.array(z.string().min(1).max(64)).max(MAX_LINKS_PER_RESOLVE),
});
