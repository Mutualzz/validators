import z from "zod";

const IMAGE_SIZES = [16, 32, 64, 128, 256, 512, 1024, 2048, 4096];
const MAX_IMAGE_SIZE = 4096;

export const zSize = z.coerce
  .number()
  .int()
  .min(1)
  .max(MAX_IMAGE_SIZE)
  .transform(
    (size) => IMAGE_SIZES.find((step) => step >= size) ?? MAX_IMAGE_SIZE,
  );
