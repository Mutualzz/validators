import z from "zod";
import { snowflake } from "./reusables/snowflake";

export const safetyReviewQueues = [
  "review",
  "failed",
  "removed",
  "cleared",
  "confirmed",
] as const;

export const validateStaffSafetyReviewQuery = z.object({
  status: z.enum(safetyReviewQueues).default("review"),
  before: snowflake("Invalid cursor").optional(),
  limit: z.coerce.number().min(1).max(100).default(50),
});

export const validateStaffSafetyReviewParams = z.object({
  scanId: snowflake("Invalid scan ID"),
});

export const validateStaffSafetyReviewDecisionBody = z.object({
  reason: z.string().trim().max(500).optional(),
});
