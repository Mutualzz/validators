import { validateNonGradientColor, sanitizeDisplayText } from "./utils";
import z from "zod";
import { snowflake } from "./reusables/snowflake";

export const validateRoleParams = z.object({
    spaceId: snowflake("Invalid space ID"),
    roleId: snowflake("Invalid role ID"),
});

export const ROLE_MEMBERS_PAGE_SIZE = 50;

export const validateRoleMembersQuery = z.object({
    q: z.string().trim().max(32).optional(),
    offset: z.coerce.number().int().min(0).max(1_000_000).default(0),
});

export const validateRoleUpdate = z.object({
    name: z
        .string({ error: "Invalid role name" })
        .trim()
        .transform(sanitizeDisplayText)
        .refine((val) => val.length >= 1, {
            message: "Role name must be at least 1 character",
        })
        .refine((val) => val.length <= 100, {
            message: "Role name must be at most 100 characters",
        })
        .optional(),
    color: validateNonGradientColor.optional(),
    position: z
        .number({ error: "Invalid role position" })
        .int()
        .nonnegative()
        .optional(),
    mentionable: z.boolean().optional(),
    hoist: z.boolean().optional(),
    allow: z.string({ error: "Invalid bitfield" }).optional(),
    deny: z.string({ error: "Invalid bitfield" }).optional(),
});

export const validateRoleMemberParams = z.object({
    spaceId: snowflake("Invalid space ID"),
    userId: snowflake("Invalid user ID"),
    roleId: snowflake("Invalid role ID"),
});
