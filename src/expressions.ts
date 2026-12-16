import z from "zod";
import { snowflake } from "./reusables/snowflake";

const UNSAFE_NAME_CHARS = /[\u0000-\u001F\u007F<>\\]/g;

export const sanitizeEmojiNameInput = (val: string) =>
  val
    .toLowerCase()
    .replace(/[\s.-]+/g, "_")
    .replace(/[^a-z0-9_]/g, "")
    .replace(/_{2,}/g, "_")
    .replace(/^_+/, "");

export const sanitizeEmojiName = (val: string) =>
  sanitizeEmojiNameInput(val).replace(/_+$/, "");

export const EXPRESSION_LIMITS = {
  emoji: 50,
  sticker: 50,
  sound: 25,
} as const;

export const sanitizeStickerNameInput = (val: string) =>
  val
    .replace(UNSAFE_NAME_CHARS, "")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/\s+/g, " ")
    .replace(/^\s+/, "");

export const sanitizeStickerName = (val: string) =>
  sanitizeStickerNameInput(val).trim();

const emojiNameSchema = z
  .string()
  .trim()
  .transform(sanitizeEmojiName)
  .pipe(
    z
      .string()
      .min(2, { message: "Expression name must be at least 2 characters" })
      .max(32, { message: "Expression name must be at most 32 characters" })
      .regex(/^[a-z0-9_]+$/, {
        message:
          "Expression name may only contain letters, numbers, and underscores",
      }),
  );

const freeNameSchema = (label: string) =>
  z
    .string()
    .trim()
    .transform(sanitizeStickerName)
    .pipe(
      z
        .string()
        .min(2, { message: `${label} name must be at least 2 characters` })
        .max(32, { message: `${label} name must be at most 32 characters` })
        .regex(/^[\p{L}\p{N}\p{M} ._'\-!?&+#]+$/u, {
          message: `${label} name contains invalid characters`,
        }),
    );

const stickerNameSchema = freeNameSchema("Sticker");
const soundNameSchema = freeNameSchema("Sound");

export const SOUND_MAX_BYTES = 100 * 1024 * 1024;
export const STICKER_MAX_BYTES = 2 * 1024 * 1024;
export const STICKER_MAX_DURATION_MS = 5000;
export const STICKER_MAX_DIMENSION = 320;
export const SOUND_MAX_DURATION_MS = 5200;

export const parseExpressionName = (type: string | number, name: string) => {
  switch (String(type)) {
    case "1":
      return stickerNameSchema.parse(name);
    case "2":
      return soundNameSchema.parse(name);
    default:
      return emojiNameSchema.parse(name);
  }
};

const soundVolume = z.coerce
  .number({ error: "Volume must be a number" })
  .min(0, { error: "Volume must be at least 0" })
  .max(1, { error: "Volume must be at most 1" });

const soundEmojiName = z
  .string()
  .trim()
  .max(32, { error: "Emoji must be at most 32 characters" })
  .regex(/^\p{Extended_Pictographic}/u, {
    error: "Emoji must be a standard emoji",
  });

const stickerDescription = z
  .string()
  .trim()
  .min(2, { error: "Description must be at least 2 characters" })
  .max(100, { error: "Description must be at most 100 characters" });

const stickerTags = z
  .string()
  .trim()
  .max(200, { error: "Tags must be at most 200 characters" });

const nullableField = <Schema extends z.ZodType>(schema: Schema) =>
  z.preprocess(
    (value) => (value === "" || value === "null" ? null : value),
    schema.nullable(),
  );

export const validateExpressionPutBody = z
  .object({
    spaceId: snowflake().optional(),

    name: z.string().trim(),

    type: z.string().refine((val) => ["0", "1", "2"].includes(val), {
      error: "Invalid expression type provided",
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

    volume: soundVolume.optional(),
    emojiId: nullableField(snowflake()).optional(),
    emojiName: nullableField(soundEmojiName).optional(),
    description: nullableField(stickerDescription).optional(),
    tags: nullableField(stickerTags).optional(),
    trimStartMs: z.coerce.number().int().min(0).optional(),
    trimEndMs: z.coerce.number().int().min(1).optional(),
  })
  .refine(
    (data) =>
      data.trimStartMs === undefined ||
      data.trimEndMs === undefined ||
      data.trimEndMs > data.trimStartMs,
    { error: "Trim end must be after trim start", path: ["trimEndMs"] },
  )
  .transform((data) => ({
    ...data,
    name: parseExpressionName(data.type, data.name),
  }));

export const validateExpressionPatchBody = (type: string | number) =>
  z
    .object({
      name: z.string().trim().optional(),
      volume: soundVolume.optional(),
      emojiId: nullableField(snowflake()).optional(),
      emojiName: nullableField(soundEmojiName).optional(),
      description: nullableField(stickerDescription).optional(),
      tags: nullableField(stickerTags).optional(),
    })
    .transform((data) => ({
      ...data,
      name:
        data.name === undefined
          ? undefined
          : parseExpressionName(type, data.name),
    }));

export const soundFileValidator = z.object({
  fieldname: z.string(),
  originalname: z.string().min(1),
  encoding: z.string(),
  mimetype: z.enum(
    ["audio/mpeg", "audio/mp3", "audio/ogg", "application/ogg"],
    {
      error: "Sounds must be MP3 or Ogg files",
    },
  ),
  size: z
    .number()
    .min(1, "File size must be greater than 0 bytes")
    .max(SOUND_MAX_BYTES, "Sounds can be at most 100 MB"),
  buffer: z.instanceof(Uint8Array),
});

export const stickerFileValidator = z.object({
  fieldname: z.string(),
  originalname: z.string().min(1),
  encoding: z.string(),
  mimetype: z.enum(["image/png", "image/apng", "image/gif", "image/webp"], {
    error: "Stickers must be PNG, APNG, GIF or WebP files",
  }),
  size: z
    .number()
    .min(1, "File size must be greater than 0 bytes")
    .max(STICKER_MAX_BYTES, "Stickers can be at most 2 MB"),
  buffer: z.instanceof(Uint8Array),
});

export const validateSoundboardSoundsQuery = z.object({
  spaceId: snowflake().optional(),
});

export const validateSoundboardTopQuery = z.object({
  spaceId: snowflake(),
});

export const validateTopExpressionsQuery = z.object({
  spaceId: snowflake(),
});

export const validateSendSoundboardSoundBody = z.object({
  soundId: snowflake(),
});

export const validateExpressionParams = z.object({
  expressionId: snowflake(),
});
