import emojiRegex from "emojibase-regex";
import { validateNonGradientColor, sanitizeMarkdownDisplayText } from "./utils";
import z from "zod";
import { DISPLAY_NAME_EFFECTS } from "@mutualzz/types";
import { snowflake } from "./reusables/snowflake";

const ROLE_NAME_STYLE_TAG =
    /\[(?:color|effect|anim)=[^\]]*\]|\[\/(?:color|effect|anim)\]/gi;

export const stripRoleNameStyleTags = (name: string) =>
    name.replace(ROLE_NAME_STYLE_TAG, "");

export const validateRoleStyle = z
    .object({
        gradient: z
            .string()
            .max(512)
            .regex(/^linear-gradient\(.+\)$/i, "Must be a linear gradient")
            .nullable()
            .optional(),
        effect: z.enum(DISPLAY_NAME_EFFECTS).nullable().optional(),
        effectColor: z
            .string()
            .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Must be a hex color")
            .nullable()
            .optional(),
        override: z.boolean().nullable().optional(),
    })
    .nullable();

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
        .transform((value) =>
            sanitizeMarkdownDisplayText(stripRoleNameStyleTags(value)),
        )
        .refine((val) => val.length >= 1, {
            message: "Role name must be at least 1 character",
        })
        .refine((val) => val.length <= 100, {
            message: "Role name must be at most 100 characters",
        })
        .optional(),
    color: validateNonGradientColor.optional(),
    style: validateRoleStyle.optional(),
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

const SINGLE_EMOJI = new RegExp(`^(?:${emojiRegex.source})$`);

export const validateRoleIcon = z.union([
    z.object({
        unicodeEmoji: z
            .string({ error: "Invalid emoji" })
            .max(32)
            .refine((value) => SINGLE_EMOJI.test(value), {
                message: "Role icon must be a single emoji",
            }),
    }),
    z.object({
        emojiId: snowflake("Invalid emoji ID"),
    }),
]);

export const validateRoleMemberParams = z.object({
    spaceId: snowflake("Invalid space ID"),
    userId: snowflake("Invalid user ID"),
    roleId: snowflake("Invalid role ID"),
});
