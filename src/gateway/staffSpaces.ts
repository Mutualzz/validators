import z from "zod";
import { zSnowflake } from "../reusables/snowflake";
import { vanityCodeFormat } from "../space";
import { sanitizeDisplayText } from "../utils";

export const STAFF_SPACES_PAGE_SIZE = 25;
export const STAFF_SPACE_ACTIONS_PAGE_SIZE = 50;

const nonce = z.string().min(1).max(64);

const reason = z
  .string()
  .trim()
  .transform(sanitizeDisplayText)
  .refine((value) => value.length >= 1, {
    error: "A reason is required",
  })
  .refine((value) => value.length <= 512, {
    error: "Reason must be at most 512 characters",
  });

export const gatewayStaffSpaceListPayload = z.object({
  nonce,
  query: z.string().trim().min(1).max(100).optional(),
  flag: z.string().trim().min(1).max(32).optional(),
  before: zSnowflake.optional(),
});

export const gatewayStaffSpaceGetPayload = z.object({
  nonce,
  spaceId: zSnowflake,
});

export const gatewayStaffSpaceActionListPayload =
  gatewayStaffSpaceGetPayload.extend({
    before: zSnowflake.optional(),
  });

export const gatewayStaffSpaceFlagSetPayload =
  gatewayStaffSpaceGetPayload.extend({
    flag: z.string().trim().min(1).max(32),
    enabled: z.boolean(),
  });

export const gatewayStaffSpaceLockdownSetPayload =
  gatewayStaffSpaceGetPayload.extend({
    enabled: z.boolean(),
    reason,
  });

export const gatewayStaffSpaceVanitySetPayload =
  gatewayStaffSpaceGetPayload.extend({
    vanityCode: vanityCodeFormat.nullable(),
    reason,
  });

export const gatewayStaffSpaceDeletePayload =
  gatewayStaffSpaceGetPayload.extend({
    reason,
  });
