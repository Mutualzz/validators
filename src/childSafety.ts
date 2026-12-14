import z from "zod";
import { snowflake } from "./reusables/snowflake";

export const childSafetyNcmecStatuses = [
  "pending",
  "submitted",
  "failed",
] as const;

export const validateStaffChildSafetyQuery = z.object({
  status: z.enum(childSafetyNcmecStatuses).optional(),
  before: snowflake("Invalid cursor").optional(),
  limit: z.coerce.number().min(1).max(100).default(50),
});

export const validateStaffChildSafetyParams = z.object({
  incidentId: snowflake("Invalid incident ID"),
});

export const validateStaffChildSafetyLegalHoldBody = z.object({
  legalHold: z.boolean(),
  reason: z.string().trim().min(1, "A reason is required").max(500),
});

export const linkSignalSubjectTypes = ["space", "user"] as const;

export const validateStaffLinkSignalQuery = z.object({
  type: z.enum(linkSignalSubjectTypes).default("space"),
  offset: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export const validateStaffLinkSignalParams = z.object({
  type: z.enum(linkSignalSubjectTypes),
  subjectId: snowflake("Invalid ID"),
});
