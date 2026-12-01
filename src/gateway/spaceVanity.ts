import z from "zod";
import { zSnowflake } from "../reusables/snowflake";
import { sanitizeDisplayText } from "../utils";

export const PARTNER_PITCH_MIN_LENGTH = 20;
export const PARTNER_PITCH_MAX_LENGTH = 1000;
export const PARTNER_REAPPLY_DAYS = 30;
export const PARTNER_APPLICATIONS_PAGE_SIZE = 50;

const nonce = z.string().min(1).max(64);

export const gatewaySpaceVanityGetPayload = z.object({
  nonce,
  spaceId: zSnowflake,
});

export const gatewayPartnerApplicationSubmitPayload =
  gatewaySpaceVanityGetPayload.extend({
    pitch: z
      .string()
      .trim()
      .transform(sanitizeDisplayText)
      .refine((value) => value.length >= PARTNER_PITCH_MIN_LENGTH, {
        error: `Your application must be at least ${PARTNER_PITCH_MIN_LENGTH} characters long`,
      })
      .refine((value) => value.length <= PARTNER_PITCH_MAX_LENGTH, {
        error: `Your application must be at most ${PARTNER_PITCH_MAX_LENGTH} characters long`,
      }),
  });

export const gatewayStaffApplicationListPayload = z.object({
  nonce,
  status: z.enum(["pending", "accepted", "rejected"]).optional(),
  before: zSnowflake.optional(),
});

export const gatewayStaffApplicationReviewPayload = z.object({
  nonce,
  applicationId: zSnowflake,
  accepted: z.boolean(),
  response: z
    .string()
    .trim()
    .max(512, { error: "Response must be at most 512 characters" })
    .transform(sanitizeDisplayText)
    .optional(),
});
