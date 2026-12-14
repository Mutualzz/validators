import z from "zod";
import { snowflake } from "./reusables/snowflake";
import { emailRegex } from "./regexes";
import { sanitizeDisplayText } from "./utils";
import { typingEmojiSlot } from "./profile";
import { zJsonString } from "./reusables/multipart";

const reservedVanityCodes = new Set([
  "admin",
  "api",
  "app",
  "discover",
  "invite",
  "login",
  "mutualzz",
  "official",
  "register",
  "settings",
  "staff",
  "support",
]);

export const SPACE_TRAIT_LIMIT = 10;
export const SPACE_TRAIT_MAX_LENGTH = 24;
export const SPACE_GAME_LIMIT = 25;
export const SPACE_LINK_LIMIT = 10;

const isHttpsUrl = (value: string) => {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
};

const hasNoDuplicates = (values: string[]) =>
  new Set(values).size === values.length;

export const vanityCodeFormat = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, { error: "Vanity code must be at least 3 characters long" })
  .max(32, { error: "Vanity code must be at most 32 characters long" })
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    error: "Vanity code can only use letters, numbers and single hyphens",
  });

export const isReservedVanityCode = (code: string) =>
  reservedVanityCodes.has(code);

export const validateSpaceCreate = z.object({
  name: z
    .string()
    .trim()
    .transform(sanitizeDisplayText)
    .refine((val) => val.length >= 2, {
      message: "Space name must be at least 2 characters long",
    })
    .refine((val) => val.length <= 100, {
      message: "Space name must be at most 100 characters long",
    })
    .refine((val) => !emailRegex.test(val), {
      error: "Name cannot be an email",
    }),

  crop: z
    .object({
      x: z.number().min(0, {
        error: "Crop x must be at least 0",
      }),
      y: z.number().min(0, {
        error: "Crop y must be at least 0",
      }),
      width: z.number().min(1, {
        error: "Crop width must be at least 1",
      }),
      height: z.number().min(1, {
        error: "Crop height must be at least 1",
      }),
    })
    .nullable()
    .optional(),
});

export const validateSpaceDeleteParams = z.object({
  spaceId: snowflake("Invalid space ID"),
});

export const validateSpaceGetBulkQuery = z.object({
  limit: z
    .number()
    .min(10, {
      error: "You can request minimum of 10",
    })
    .max(100, {
      error: "You can request maximum of 100",
    })
    .default(50),
});

export const validateSpaceGetOneParams = validateSpaceDeleteParams;

const spaceTrait = z.object({
  text: z
    .string()
    .transform(sanitizeDisplayText)
    .refine((value) => value.length >= 1, {
      message: "Trait can't be empty",
    })
    .refine((value) => value.length <= SPACE_TRAIT_MAX_LENGTH, {
      message: `Trait must be at most ${SPACE_TRAIT_MAX_LENGTH} characters long`,
    }),
  emoji: typingEmojiSlot.nullable(),
});

export const spaceTraits = z
  .array(spaceTrait)
  .max(SPACE_TRAIT_LIMIT, {
    message: `A space can have at most ${SPACE_TRAIT_LIMIT} traits`,
  })
  .refine(
    (traits) =>
      hasNoDuplicates(traits.map((trait) => trait.text.toLowerCase())),
    { message: "Traits must be unique" },
  );

export const spaceLinks = z
  .array(
    z.object({
      url: z
        .string()
        .trim()
        .max(2048)
        .refine(isHttpsUrl, { message: "Must be an https link" }),
    }),
  )
  .max(SPACE_LINK_LIMIT, {
    message: `A space can have at most ${SPACE_LINK_LIMIT} links`,
  })
  .refine(
    (links) => hasNoDuplicates(links.map((link) => new URL(link.url).href)),
    { message: "Links must be unique" },
  );

export const spaceGameIds = z
  .array(z.string().trim().min(1).max(64))
  .max(SPACE_GAME_LIMIT, {
    message: `A space can have at most ${SPACE_GAME_LIMIT} games`,
  })
  .refine(hasNoDuplicates, { message: "Games must be unique" });

const spaceLocale = z
  .string()
  .regex(/^[a-z]{2,3}(-[A-Z]{2})?$/, { message: "Invalid language" });

const emptyToNull = (value: unknown) => (value === "" ? null : value);

export const validateSpaceUpdateParams = z.object({
  spaceId: snowflake("Invalid space ID"),
});

export const validateSpaceUpdate = z.object({
  name: z
    .string()
    .trim()
    .transform(sanitizeDisplayText)
    .refine((val) => val.length >= 2, {
      message: "Space name must be at least 2 characters long",
    })
    .refine((val) => val.length <= 100, {
      message: "Space name must be at most 100 characters long",
    })
    .optional(),

  description: z
    .string()
    .trim()
    .max(1000, { message: "Description must be at most 1000 characters long" })
    .nullable()
    .optional(),

  nsfw: z.boolean().optional(),

  crop: z
    .object({
      x: z.number().min(0, { error: "Crop x must be at least 0" }),
      y: z.number().min(0, { error: "Crop y must be at least 0" }),
      width: z.number().min(1, { error: "Crop width must be at least 1" }),
      height: z.number().min(1, { error: "Crop height must be at least 1" }),
    })
    .nullable()
    .optional(),

  themeId: z
    .string()
    .trim()
    .nullable()
    .optional()
    .transform((val) => (val === "" ? null : val)),

  vanityCode: z
    .preprocess(
      (value) => (value === "" ? null : value),
      vanityCodeFormat.nullable().optional(),
    )
    .optional(),

  vanityChannelId: z
    .preprocess(
      (value) => (value === "" ? null : value),
      snowflake("Invalid channel ID").nullable().optional(),
    )
    .optional(),

  bannerColor: z
    .preprocess(
      emptyToNull,
      z
        .string()
        .regex(/^#[0-9a-fA-F]{6}$/, { message: "Must be a hex color" })
        .nullable(),
    )
    .optional(),

  locale: z.preprocess(emptyToNull, spaceLocale.nullable()).optional(),

  traits: zJsonString.pipe(spaceTraits).optional(),
  links: zJsonString.pipe(spaceLinks).optional(),
  showLinks: z
    .preprocess(
      (value) => (value === "true" ? true : value === "false" ? false : value),
      z.boolean(),
    )
    .optional(),
  gameIds: zJsonString.pipe(spaceGameIds).optional(),
});
