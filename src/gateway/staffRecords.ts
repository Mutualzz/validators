import z from "zod";
import { zSnowflake } from "../reusables/snowflake";
import { validateStaffCreateNoteBody } from "../staff";

export const STAFF_RECORDS_PAGE_SIZE = 50;

export const staffActionCategories = [
  "users",
  "spaces",
  "content",
  "reports",
  "changelogs",
  "status",
] as const;

export type StaffActionCategory = (typeof staffActionCategories)[number];

const nonce = z.string().min(1).max(64);

export const gatewayStaffSpaceNoteAddPayload = z.object({
  nonce,
  spaceId: zSnowflake,
  content: validateStaffCreateNoteBody.shape.content,
});

export const gatewayStaffReportListPayload = z
  .object({
    nonce,
    userId: zSnowflake.optional(),
    spaceId: zSnowflake.optional(),
    before: zSnowflake.optional(),
  })
  .refine((value) => !!value.userId !== !!value.spaceId, {
    error: "Provide either a user or a space",
  });

export const gatewayStaffActionListPayload = z.object({
  nonce,
  actorId: zSnowflake.optional(),
  category: z.enum(staffActionCategories).optional(),
  before: zSnowflake.optional(),
});
