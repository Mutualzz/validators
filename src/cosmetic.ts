import {
  type CosmeticAnimationType,
  COSMETIC_FRAME_MAX_CARD_RADIUS,
  COSMETIC_KINDS,
  COSMETIC_RING_STYLES,
} from "@mutualzz/types";
import { z } from "zod";
import { invisibleCharsRegex } from "./constants";
import { snowflake } from "./reusables/snowflake";
import { sanitizeDisplayText, validateNonGradientColor } from "./utils";

export const MAX_COSMETIC_LAYERS = 8;
export const MAX_COSMETIC_RING_STOPS = 8;
export const MAX_COSMETIC_BATCH = 100;

const cosmeticAnimation = (
  types: [CosmeticAnimationType, ...CosmeticAnimationType[]],
) =>
  z
    .object({
      type: z.enum(types),
      durationMs: z.number().int().min(500).max(20_000),
    })
    .nullable()
    .optional();

const cosmeticRingLayer = z.object({
  type: z.literal("ring"),
  stops: z.array(validateNonGradientColor).min(1).max(MAX_COSMETIC_RING_STOPS),
  thickness: z.number().min(0.01).max(0.3),
  style: z.enum(COSMETIC_RING_STYLES).nullable().optional(),
  dashes: z.number().int().min(4).max(48).nullable().optional(),
  offset: z.number().min(-0.3).max(0.3).nullable().optional(),
  animation: cosmeticAnimation(["rotate", "pulse"]),
});

const cosmeticGlowLayer = z.object({
  type: z.literal("glow"),
  color: validateNonGradientColor,
  blur: z.number().min(0).max(0.5),
  animation: cosmeticAnimation(["pulse"]),
});

const cosmeticImageLayer = z.object({
  type: z.literal("image"),
  assetId: snowflake("Invalid asset ID"),
});

const cosmeticFillLayer = z.object({
  type: z.literal("fill"),
  stops: z.array(validateNonGradientColor).min(1).max(MAX_COSMETIC_RING_STOPS),
  angle: z.number().int().min(0).max(360).nullable().optional(),
  animation: cosmeticAnimation(["shift", "flow", "pulse"]),
});

const cosmeticSparklesLayer = z.object({
  type: z.literal("sparkles"),
  color: validateNonGradientColor,
  count: z.number().int().min(1).max(24),
  size: z.number().min(0.02).max(0.15),
  seed: z.number().int().min(0).max(9999).nullable().optional(),
  animation: cosmeticAnimation(["twinkle"]),
});

const cosmeticOrbitLayer = z.object({
  type: z.literal("orbit"),
  color: validateNonGradientColor,
  count: z.number().int().min(1).max(12),
  size: z.number().min(0.02).max(0.12),
  offset: z.number().min(-0.3).max(0.3).nullable().optional(),
  animation: cosmeticAnimation(["rotate", "pulse"]),
});

const cosmeticShimmerLayer = z.object({
  type: z.literal("shimmer"),
  color: validateNonGradientColor,
  width: z.number().min(0.05).max(0.5),
  angle: z.number().int().min(0).max(360).nullable().optional(),
  durationMs: z.number().int().min(1000).max(20_000),
});

export const validateCosmeticSpec = z.object({
  layers: z
    .array(
      z.discriminatedUnion("type", [
        cosmeticRingLayer,
        cosmeticGlowLayer,
        cosmeticImageLayer,
        cosmeticFillLayer,
        cosmeticSparklesLayer,
        cosmeticOrbitLayer,
        cosmeticShimmerLayer,
      ]),
    )
    .min(1, "Add at least one layer")
    .max(MAX_COSMETIC_LAYERS, `At most ${MAX_COSMETIC_LAYERS} layers`),
  cardRadius: z
    .number()
    .int()
    .min(0)
    .max(COSMETIC_FRAME_MAX_CARD_RADIUS)
    .nullable()
    .optional(),
  showOnProfilePage: z.boolean().nullable().optional(),
});

const cosmeticName = z
  .string()
  .trim()
  .transform(sanitizeDisplayText)
  .refine((value) => value.length >= 1 && value.length <= 32, {
    message: "Name must be between 1 and 32 characters",
  })
  .refine((value) => !invisibleCharsRegex.test(value), {
    message: "Name contains invisible or invalid characters",
  });

const cosmeticDescription = z
  .string()
  .trim()
  .transform(sanitizeDisplayText)
  .refine((value) => value.length <= 500, {
    message: "Description must be at most 500 characters",
  })
  .nullable()
  .optional();

export const validateCosmeticCreate = z.object({
  kind: z.enum(COSMETIC_KINDS),
  name: cosmeticName,
  description: cosmeticDescription,
  spec: validateCosmeticSpec,
});

export const validateCosmeticUpdate = z.object({
  name: cosmeticName.optional(),
  description: cosmeticDescription,
  spec: validateCosmeticSpec.optional(),
});

export const validateCosmeticParams = z.object({
  cosmeticId: snowflake("Cosmetic ID is required"),
});

export const validateCosmeticLibraryQuery = z.object({
  kind: z.enum(COSMETIC_KINDS).optional(),
  query: z.string().trim().max(100).optional(),
  sort: z.enum(["popular", "new"]).default("popular"),
  limit: z.coerce.number().int().min(1).max(50).default(30),
  offset: z.coerce.number().int().min(0).max(10_000).default(0),
});

export const validateCosmeticBatchQuery = z.object({
  ids: z
    .string()
    .transform((value) => [
      ...new Set(
        value
          .split(",")
          .map((id) => id.trim())
          .filter(Boolean),
      ),
    ])
    .pipe(
      z.array(snowflake("Invalid cosmetic ID")).min(1).max(MAX_COSMETIC_BATCH),
    ),
});

const equippedCosmeticId = snowflake("Invalid cosmetic ID")
  .nullable()
  .optional();

export const validateEquippedCosmetics = z
  .object({
    decoration: equippedCosmeticId,
    nameplate: equippedCosmeticId,
    profileEffect: equippedCosmeticId,
  })
  .strict();

export const validateSpaceCosmeticsParams = z.object({
  spaceId: snowflake("Invalid space ID"),
});

const spaceEquippedCosmeticId = z
  .union([snowflake("Invalid cosmetic ID"), z.literal("main")])
  .nullable()
  .optional();

export const validateSpaceEquippedCosmetics = z
  .object({
    decoration: spaceEquippedCosmeticId,
    nameplate: spaceEquippedCosmeticId,
    profileEffect: spaceEquippedCosmeticId,
  })
  .strict();

export const validateCosmeticAssetUpload = z.object({
  kind: z.enum(COSMETIC_KINDS),
});

export const validateCdnCosmeticAssetParams = z.object({
  assetId: z.string().regex(/^\d{1,19}$/, "Invalid asset ID"),
});

export const validateCdnCosmeticAssetQuery = z.object({
  static: z.enum(["true", "1"]).optional(),
});
