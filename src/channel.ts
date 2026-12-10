import z from "zod";
import { snowflake } from "./reusables/snowflake";
import { emailRegex } from "./regexes";
import { sanitizeMarkdownDisplayText } from "./utils";

const channelNameSchema = z
  .string()
  .trim()
  .transform(sanitizeMarkdownDisplayText)
  .refine((val) => val.length >= 1, {
    message: "Channel name must be at least 1 characters long",
  })
  .refine((val) => val.length <= 100, {
    message: "Channel name must be at most 100 characters long",
  })
  .refine((val) => !emailRegex.test(val), {
    error: "Name cannot be an email",
  });

export const CHANNEL_TOPIC_MAX_LENGTH = 1024;

const channelTopicSchema = z
  .string()
  .trim()
  .transform(sanitizeMarkdownDisplayText)
  .refine((val) => val.length <= CHANNEL_TOPIC_MAX_LENGTH, {
    message: `Topic cannot be longer than ${CHANNEL_TOPIC_MAX_LENGTH} characters`,
  })
  .refine((val) => !emailRegex.test(val), {
    error: "Topic cannot contain an email",
  });

// GET
export const validateChannelParamsGet = z.object({
  channelId: snowflake("Channel ID is required"),
});

// POST
export const validateChannelBodyCreate = z.object({
  name: channelNameSchema,
  type: z.string().refine((val) => ["0", "1", "2", "3", "4"].includes(val), {
    error: "Invalid channel type provided",
  }),

  parentId: snowflake().optional().nullable(),
  spaceId: snowflake(),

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
      rounded: z.boolean().optional(),
    })
    .nullable()
    .optional(),
});

// PATCH
export const validateChannelParamsUpdate = z.object({
  channelId: snowflake("Channel ID is required"),
});

export const validateChannelBodyUpdate = z.object({
  name: channelNameSchema.optional(),

  topic: z.union([channelTopicSchema, z.null()]).optional(),

  parentId: snowflake().nullable().optional(),

  nsfw: z.boolean().optional(),

  position: z
    .number({ error: "Invalid channel position" })
    .int()
    .nonnegative()
    .optional(),

  spaceId: snowflake().optional(),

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
      rounded: z.boolean().optional(),
    })
    .nullable()
    .optional(),
});

export const validateChannelBulkBodyPatch = z.object({
  spaceId: snowflake(),
  channels: z.array(
    validateChannelBodyUpdate.extend({
      id: z.string({ error: "Invalid Channel ID" }),
    }),
  ),
});

// DELETE
export const validateChannelParamsDelete = z.object({
  channelId: snowflake("Invalid Channel ID"),
});

export const validateChannelQueryDelete = z.object({
  parentOnly: z
    .string()
    .refine((val) => val === "true" || val === "false")
    .transform((val) => val === "true")
    .optional(),
  spaceId: snowflake().optional(),
});
