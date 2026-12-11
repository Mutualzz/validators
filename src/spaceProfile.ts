import { z } from "zod";
import {
  SPACE_BIO_MAX_LENGTH,
  SPACE_NICKNAME_MAX_LENGTH,
  SPACE_PRONOUNS_MAX_LENGTH,
  spaceMemberImageHash,
  spaceMemberOptionalText,
} from "./gateway/spaceMemberProfile";
import {
  validateMobileProfileBlock,
  validateProfileBlock,
  validateProfileUpdate,
  validateProfileVersionDelete,
} from "./profile";
import { zSnowflake } from "./reusables/snowflake";

export const validateSpaceProfileParams = z.object({
  spaceId: zSnowflake,
});

export const validateSpaceProfileMemberParams =
  validateSpaceProfileParams.extend({
    userId: zSnowflake,
  });

export const validateSpaceProfileVersionDelete =
  validateSpaceProfileParams.extend(validateProfileVersionDelete.shape);

export const validateSpaceProfileUpdate = validateProfileUpdate
  .pick({
    backgroundColor: true,
    backgroundImage: true,
    backgroundImageFit: true,
    profileMusicUrl: true,
    profileMusicTrackId: true,
    profileMusicTrackSource: true,
    profileMusicTitle: true,
    profileMusicAuthorName: true,
    pageFontFamily: true,
    theme: true,
    displayNameStyle: true,
    typingEmojis: true,
    typingEmojiAnimation: true,
    typingText: true,
    badgeSettings: true,
  })
  .extend({
    blocks: z.array(validateProfileBlock).max(100).nullable().optional(),
    mobileBlocks: z
      .array(validateMobileProfileBlock)
      .max(100)
      .nullable()
      .optional(),
    nickname: spaceMemberOptionalText(SPACE_NICKNAME_MAX_LENGTH),
    bio: spaceMemberOptionalText(SPACE_BIO_MAX_LENGTH),
    pronouns: spaceMemberOptionalText(SPACE_PRONOUNS_MAX_LENGTH),
    avatar: spaceMemberImageHash,
    banner: spaceMemberImageHash,
  });
