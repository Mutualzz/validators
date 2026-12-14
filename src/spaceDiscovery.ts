import z from "zod";
import { snowflake } from "./reusables/snowflake";
import { sanitizeDisplayText } from "./utils";

export const DISCOVERY_MIN_SPACE_AGE_DAYS = 7;
export const DISCOVERY_MIN_MEMBERS = 10;
export const DISCOVERY_MIN_DESCRIPTION_LENGTH = 50;
export const DISCOVERY_MIN_OWNER_ACCOUNT_AGE_DAYS = 30;
export const DISCOVERY_REAPPLY_DAYS = 7;
export const DISCOVERY_PITCH_MIN_LENGTH = 20;
export const DISCOVERY_PITCH_MAX_LENGTH = 1000;
export const DISCOVERY_PAGE_SIZE = 24;
export const DISCOVERY_SEARCH_MAX_LENGTH = 100;
export const DISCOVERY_STAFF_PAGE_SIZE = 50;

export const discoverySorts = ["members", "online", "newest"] as const;
export type DiscoverySort = (typeof discoverySorts)[number];

export const staffDiscoveryQueues = [
  "pending",
  "approved",
  "rejected",
  "delisted",
  "withdrawn",
] as const;

export const validateSpaceDiscoveryParams = z.object({
  spaceId: snowflake("Invalid space ID"),
});

export const validateSpaceDiscoveryApplyBody = z.object({
  pitch: z
    .string()
    .trim()
    .transform(sanitizeDisplayText)
    .refine((value) => value.length >= DISCOVERY_PITCH_MIN_LENGTH, {
      error: `Your application must be at least ${DISCOVERY_PITCH_MIN_LENGTH} characters long`,
    })
    .refine((value) => value.length <= DISCOVERY_PITCH_MAX_LENGTH, {
      error: `Your application must be at most ${DISCOVERY_PITCH_MAX_LENGTH} characters long`,
    }),
});

const queryBoolean = z
  .enum(["true", "false"])
  .transform((value) => value === "true");

export const validateDiscoverySpacesQuery = z.object({
  query: z.string().trim().max(DISCOVERY_SEARCH_MAX_LENGTH).optional(),
  gameId: z.string().trim().min(1).max(64).optional(),
  trait: z.string().trim().min(1).max(64).optional(),
  locale: z
    .string()
    .regex(/^[a-z]{2,3}(-[A-Z]{2})?$/, { message: "Invalid language" })
    .optional(),
  featured: queryBoolean.optional(),
  sort: z.enum(discoverySorts).default("members"),
  offset: z.coerce.number().int().min(0).max(10_000).default(0),
  limit: z.coerce.number().int().min(1).max(50).default(DISCOVERY_PAGE_SIZE),
});

export const validateStaffDiscoveryQuery = z.object({
  status: z.enum(staffDiscoveryQueues).default("pending"),
  before: snowflake("Invalid cursor").optional(),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .default(DISCOVERY_STAFF_PAGE_SIZE),
});

export const validateStaffDiscoveryParams = z.object({
  applicationId: snowflake("Invalid application ID"),
});

export const validateStaffDiscoveryRejectBody = z.object({
  reason: z.string().trim().max(500).optional(),
});

export const validateStaffDiscoveryDelistBody = z.object({
  reason: z.string().trim().min(1, { error: "A reason is required" }).max(500),
});
