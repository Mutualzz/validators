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
export const CHANNEL_SLOWMODE_MAX_SECONDS = 21600;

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
  type: z
    .string()
    .refine((val) => ["0", "1", "2", "3", "4", "7"].includes(val), {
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

  rateLimitPerUser: z
    .number({ error: "Invalid slowmode" })
    .int()
    .min(0, { error: "Slowmode cannot be negative" })
    .max(CHANNEL_SLOWMODE_MAX_SECONDS, {
      error: "Slowmode can be at most 6 hours",
    })
    .optional(),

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

export const THREAD_AUTO_ARCHIVE_OPTIONS = [60, 1440, 4320, 10080] as const;
export const THREAD_LIST_MAX_LIMIT = 50;

const threadAutoArchiveSchema = z
  .number()
  .int()
  .refine(
    (value) =>
      (THREAD_AUTO_ARCHIVE_OPTIONS as readonly number[]).includes(value),
    { error: "Invalid auto archive duration" },
  );

const threadSlowmodeSchema = z
  .number()
  .int()
  .min(0, { error: "Slowmode cannot be negative" })
  .max(CHANNEL_SLOWMODE_MAX_SECONDS, {
    error: `Slowmode cannot be longer than ${CHANNEL_SLOWMODE_MAX_SECONDS} seconds`,
  });

export const validateThreadParams = z.object({
  channelId: snowflake("Channel ID is required"),
});

export const validateThreadMemberParams = z.object({
  channelId: snowflake("Channel ID is required"),
  userId: z.union([z.literal("@me"), snowflake("User ID is required")]),
});

export const validateThreadBodyCreate = z.object({
  name: channelNameSchema,
  private: z.boolean().optional(),
  messageId: snowflake().optional(),
  autoArchiveMinutes: threadAutoArchiveSchema.optional(),
  invitable: z.boolean().optional(),
  rateLimitPerUser: threadSlowmodeSchema.optional(),
});

const FORUM_MAX_TAGS = 20;
const FORUM_POST_MAX_TAGS = 5;
export const FORUM_TAG_NAME_MAX_LENGTH = 20;

const forumPostTagIdsSchema = z
  .array(snowflake("Invalid tag ID"))
  .max(FORUM_POST_MAX_TAGS, {
    error: `A post can have at most ${FORUM_POST_MAX_TAGS} tags`,
  })
  .refine((ids) => new Set(ids).size === ids.length, {
    error: "Tags must be unique",
  });

export const validateThreadBodyUpdate = z.object({
  name: channelNameSchema.optional(),
  archived: z.boolean().optional(),
  locked: z.boolean().optional(),
  autoArchiveMinutes: threadAutoArchiveSchema.optional(),
  invitable: z.boolean().optional(),
  rateLimitPerUser: threadSlowmodeSchema.optional(),
  appliedTagIds: forumPostTagIdsSchema.optional(),
  pinned: z.boolean().optional(),
});

const forumTagNameSchema = z
  .string()
  .trim()
  .transform(sanitizeMarkdownDisplayText)
  .refine((value) => value.length >= 1, {
    error: "Tag name is required",
  })
  .refine((value) => value.length <= FORUM_TAG_NAME_MAX_LENGTH, {
    error: `Tag name must be at most ${FORUM_TAG_NAME_MAX_LENGTH} characters long`,
  });

const forumEmojiNameSchema = z.string().trim().min(1).max(64);

export const validateForumBodyUpdate = z
  .object({
    defaultReactionEmoji: z
      .object({
        id: snowflake().nullable().optional(),
        name: forumEmojiNameSchema.nullable().optional(),
      })
      .refine((emoji) => !!emoji.id || !!emoji.name, {
        error: "Pick an emoji",
      })
      .nullable()
      .optional(),
    defaultSortOrder: z.union([z.literal(0), z.literal(1)]).optional(),
    defaultLayout: z.union([z.literal(0), z.literal(1)]).optional(),
    defaultThreadRateLimitPerUser: threadSlowmodeSchema.optional(),
    requireTag: z.boolean().optional(),
    tags: z
      .array(
        z.object({
          id: snowflake().optional(),
          name: forumTagNameSchema,
          emojiId: snowflake().nullable().optional(),
          emojiName: forumEmojiNameSchema.nullable().optional(),
          moderated: z.boolean().optional(),
        }),
      )
      .max(FORUM_MAX_TAGS, {
        error: `A forum can have at most ${FORUM_MAX_TAGS} tags`,
      })
      .optional(),
  })
  .refine(
    (body) =>
      !body.tags ||
      new Set(body.tags.map((tag) => tag.name.toLowerCase())).size ===
        body.tags.length,
    { error: "Tag names must be unique", path: ["tags"] },
  );

const multipartJsonArray = <Schema extends z.ZodType>(schema: Schema) =>
  z.preprocess((value) => {
    if (typeof value !== "string") return value;
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }, schema);

export const validateForumPostBodyCreate = z.object({
  name: channelNameSchema,
  appliedTagIds: multipartJsonArray(forumPostTagIdsSchema).optional(),
});

export const validateThreadQueryList = z.object({
  archived: z
    .enum(["true", "false"])
    .optional()
    .transform((value) => value === "true"),
  before: z.iso.datetime({ offset: true }).optional(),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(THREAD_LIST_MAX_LIMIT)
    .optional()
    .default(25),
  tagIds: z
    .string()
    .optional()
    .transform((value) =>
      value
        ? value
            .split(",")
            .map((id) => id.trim())
            .filter(Boolean)
        : [],
    )
    .pipe(z.array(snowflake("Invalid tag ID")).max(FORUM_MAX_TAGS)),
});
