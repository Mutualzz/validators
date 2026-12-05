import z from "zod";
import { snowflake } from "./reusables/snowflake";

const semverString = z
  .string()
  .trim()
  .regex(
    /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/,
    "Version must be semver (e.g. 1.2.3)",
  );

const changelogPlatform = z.enum(["desktop", "desktopRust", "mobile"]);

export const validateChangelogUnseenQuery = z.object({
  platform: changelogPlatform,
  version: semverString,
});

export const validateChangelogListQuery = z.object({
  platform: changelogPlatform,
  version: semverString,
  before: snowflake("Invalid changelog ID").optional(),
  limit: z.coerce.number().int().min(1).max(50).default(25),
});

export const validateChangelogParams = z.object({
  changelogId: snowflake("Invalid changelog ID"),
});
