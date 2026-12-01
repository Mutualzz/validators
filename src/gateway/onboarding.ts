import { ONBOARDING_STEPS } from "@mutualzz/types";
import z from "zod";

export const gatewayOnboardingUpdatePayload = z.object({
  nonce: z.string().min(1).max(64),
  step: z.enum(ONBOARDING_STEPS).nullable(),
});
