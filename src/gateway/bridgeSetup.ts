import z from "zod";
import { zSnowflake } from "../reusables/snowflake";
import { MAX_SERVER_ID, bridgeServerSettingsPatch } from "../bridges";
import { minecraftSetupCode } from "../minecraft";

const nonce = z.string().min(1).max(64);

export const gatewayBridgeSetupCodePayload = z.object({
  nonce,
  bridgeId: zSnowflake,
});

export const gatewayBridgeSetupRedeemPayload =
  gatewayBridgeSetupCodePayload.extend({
    code: minecraftSetupCode,
  });

export const gatewayBridgeServerRemovePayload =
  gatewayBridgeSetupCodePayload.extend({
    serverId: z.string().min(1).max(MAX_SERVER_ID),
  });

export const gatewayBridgeServerSettingsPayload =
  gatewayBridgeServerRemovePayload.extend(bridgeServerSettingsPatch.shape);
