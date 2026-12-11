import z from "zod";
import { snowflake } from "../reusables/snowflake";
import { zAnimated } from "../reusables/animated";
import { zFormat } from "../reusables/format";
import { zSize } from "../reusables/size";

export const rolesGetIconParams = z.object({
  roleId: snowflake("Invalid role ID"),
  icon: z.string({ error: "Invalid icon hash" }),
});

export const rolesGetIconQuery = z.object({
  format: zFormat.optional(),
  size: zSize.optional(),
  animated: zAnimated.optional(),
});
