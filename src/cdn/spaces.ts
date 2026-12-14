import z from "zod";
import { snowflake } from "../reusables/snowflake";
import { zAnimated } from "../reusables/animated";
import { zFormat } from "../reusables/format";
import { zSize } from "../reusables/size";

export const spacesGetIconParams = z.object({
  spaceId: snowflake("Invalid space ID"),
  icon: z.string({ error: "Invalid icon hash" }),
});

export const spacesGetImageParams = z.object({
  spaceId: snowflake("Invalid space ID"),
  asset: z
    .string({ error: "Invalid image hash" })
    .regex(/^(a_)?[a-f0-9]{64}(\.[a-z0-9]+)?$/i, {
      error: "Invalid image hash",
    }),
});

export const spacesGetIconQuery = z.object({
  format: zFormat.optional(),
  size: zSize.optional(),
  animated: zAnimated.optional(),
});
