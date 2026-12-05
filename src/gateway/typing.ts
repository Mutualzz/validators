import z from "zod";
import { zSnowflake } from "../reusables/snowflake";

export const gatewayTypingStartPayload = z.object({
  channelId: zSnowflake,
});
