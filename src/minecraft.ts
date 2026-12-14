import z from "zod";
import { MAX_SERVER_ID, bridgeServerSettingsPatch } from "./bridges";

export const MAX_MINECRAFT_CHAT = 2000;
export const MAX_MINECRAFT_NAME = 32;
export const MAX_MINECRAFT_ITEM_BYTES = 32768; // 32 KiB, the max size of a Minecraft item NBT tag
export const MAX_MINECRAFT_EVENT_MESSAGE = 512;

// z.guid() rather than z.uuid(): Floodgate (Bedrock) players have version-0 UUIDs
const minecraftUuid = z.guid();

const minecraftName = z
  .string()
  .trim()
  .min(1)
  .transform((name) => name.slice(0, MAX_MINECRAFT_NAME))
  .catch("Unknown");

const editSlot = {
  container: z.enum(["inventory", "enderChest"]),
  slot: z.number().int().min(0).max(40),
};

const isValidSlot = (ref: { container: string; slot: number }) =>
  ref.container === "inventory" || ref.slot <= 26;

const textureKey = z.string().regex(/^[a-z0-9_]{1,64}$/);

export const minecraftIdentifyData = z.object({
  token: z.string().min(1).max(512),
  serverId: z.string().min(1).max(MAX_SERVER_ID),
});

export const MINECRAFT_SETUP_SERVER_ID = /^[a-z0-9_-]{1,64}$/;

export const minecraftSetupCode = z
  .string()
  .trim()
  .transform((code) => code.toUpperCase())
  .pipe(z.string().regex(/^[A-Z0-9]{6}$/, "Invalid code"));

export const minecraftSetupData = z.object({
  code: minecraftSetupCode.optional(),
  serverId: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      MINECRAFT_SETUP_SERVER_ID,
      "serverId must be letters, numbers, _ or -",
    ),
});

export const minecraftChatData = z.object({
  uuid: minecraftUuid.optional(),
  name: minecraftName,
  content: z
    .string()
    .trim()
    .min(1)
    .transform((content) => content.slice(0, MAX_MINECRAFT_CHAT)),
});

export const minecraftPlayerData = z.object({
  uuid: minecraftUuid,
  name: minecraftName,
});

const advancementText = (maxLength: number) =>
  z
    .string()
    .trim()
    .transform((text) => text.slice(0, maxLength));

export const minecraftAdvancementDetails = z.object({
  title: advancementText(MAX_MINECRAFT_NAME * 4),
  description: advancementText(MAX_MINECRAFT_EVENT_MESSAGE),
  frame: z.enum(["task", "goal", "challenge"]).catch("task"),
  icon: z
    .string()
    .regex(/^minecraft:[a-z0-9_]{1,64}$/)
    .optional()
    .catch(undefined),
});

export type MinecraftAdvancementDetails = z.infer<
  typeof minecraftAdvancementDetails
>;

export const minecraftPrisonDetails = z.object({
  type: z.enum(["prestige", "rank", "enchant"]),
  prestige: z.number().int().min(0).max(1_000_000).optional().catch(undefined),
  rank: z
    .string()
    .regex(/^[A-Z]$/)
    .optional()
    .catch(undefined),
  enchant: advancementText(MAX_MINECRAFT_NAME).optional().catch(undefined),
  level: z.number().int().min(0).max(1_000_000_000).optional().catch(undefined),
});

export type MinecraftPrisonDetails = z.infer<typeof minecraftPrisonDetails>;

export const minecraftGameEventData = minecraftPlayerData.extend({
  kind: z.enum(["death", "advancement", "prison"]),
  message: z
    .string()
    .trim()
    .min(1)
    .transform((message) => message.slice(0, MAX_MINECRAFT_EVENT_MESSAGE)),
  advancement: minecraftAdvancementDetails.optional().catch(undefined),
  prison: minecraftPrisonDetails.optional().catch(undefined),
});

export const minecraftServerStatusData = z.object({
  tps: z.number().min(0).max(100),
  mspt: z.number().min(0).max(1_000_000),
  maxPlayers: z.number().int().min(0).max(1_000_000),
  version: z.string().trim().max(32).catch("unknown"),
  motd: z
    .string()
    .transform((motd) => motd.trim().slice(0, 256))
    .catch(""),
});

const minecraftItemSlot = (maxSlot: number) =>
  z.object({
    slot: z.number().int().min(0).max(maxSlot),
    type: z.string().min(1).max(128),
    amount: z.number().int().min(1).max(99),
    data: z.base64().max(MAX_MINECRAFT_ITEM_BYTES).optional(),
    enchanted: z.boolean().optional(),
    color: z.number().int().min(0).max(0xffffff).optional(),
    trim: z.object({ pattern: textureKey, material: textureKey }).optional(),
  });

export const minecraftInventoryData = minecraftPlayerData.extend({
  inventory: z.array(minecraftItemSlot(40)).max(41),
  enderChest: z.array(minecraftItemSlot(26)).max(27),
});

export const minecraftLinkData = minecraftPlayerData.extend({
  code: z
    .string()
    .trim()
    .max(32)
    .transform((code) => code.toUpperCase())
    .optional(),
});

export const minecraftVoiceJoinData = minecraftPlayerData.extend({
  room: z.string().max(64).catch("default"),
});

export const minecraftVoiceStateData = z.object({
  uuid: minecraftUuid,
  selfMute: z.boolean().catch(false),
  selfDeaf: z.boolean().catch(false),
});

export const minecraftAudioControl = z.object({
  t: z.literal("voice_state"),
  selfMute: z.boolean().catch(false),
  selfDeaf: z.boolean().catch(false),
});

export const minecraftSettingsUpdateData = z.object({
  requestId: z.string().min(1).max(64),
  settings: bridgeServerSettingsPatch,
});

export const minecraftModerationResultData = z.object({
  requestId: z.string().min(1).max(64),
  ok: z.boolean(),
  message: z
    .string()
    .transform((message) => message.slice(0, 300))
    .catch(""),
});

export const bridgeInventoryEditOp = z
  .discriminatedUnion("kind", [
    z.object({ kind: z.literal("remove"), ...editSlot }),
    z.object({
      kind: z.literal("amount"),
      ...editSlot,
      amount: z.number().int().min(1).max(99),
    }),
    z.object({
      kind: z.literal("give"),
      ...editSlot,
      type: z.string().regex(/^minecraft:[a-z0-9_]{1,64}$/),
      amount: z.number().int().min(1).max(99),
    }),
    z.object({
      kind: z.literal("move"),
      from: z.object(editSlot),
      to: z.object(editSlot),
    }),
  ])
  .refine(
    (op) =>
      op.kind === "move"
        ? isValidSlot(op.from) && isValidSlot(op.to)
        : isValidSlot(op),
    { error: "Invalid slot" },
  );

export const minecraftInventoryEditResultsData = z.object({
  batchId: z.string().min(1).max(64),
  retry: z.boolean().catch(false),
  results: z
    .array(
      z.object({
        editId: z.string().regex(/^\d{1,20}$/),
        ok: z.boolean(),
        message: z
          .string()
          .transform((message) => message.slice(0, 300))
          .catch(""),
      }),
    )
    .max(100),
  inventory: minecraftInventoryData.optional(),
});

export type MinecraftInventoryData = z.infer<typeof minecraftInventoryData>;
export type InventoryEditOp = z.infer<typeof bridgeInventoryEditOp>;
export interface InventorySlotIntent {
  type: string;
  data?: string;
}

export type InventoryEditExpected = Record<string, InventorySlotIntent | null>;
