import { describe, expect, it } from "vitest";
import sharp from "sharp";

import {
  detectImageType,
  processPropertyPhoto,
} from "@/modules/owner/lib/property-photo-storage";

describe("detectImageType", () => {
  it("detects jpeg, png, and webp by magic bytes", () => {
    expect(detectImageType(new Uint8Array([0xff, 0xd8, 0xff, 0, 0, 0, 0, 0, 0, 0, 0, 0]))).toBe(
      "jpeg",
    );
    expect(
      detectImageType(
        new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 0, 0, 0, 0, 0]),
      ),
    ).toBe("png");
    expect(
      detectImageType(
        new Uint8Array([
          0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50,
        ]),
      ),
    ).toBe("webp");
  });

  it("rejects svg and short buffers", () => {
    expect(detectImageType(new TextEncoder().encode("<svg xmlns='http://www.w3.org/2000/svg'/>"))).toBeNull();
    expect(detectImageType(new Uint8Array([0xff, 0xd8]))).toBeNull();
  });
});

describe("processPropertyPhoto", () => {
  it("resizes wide uploads to 1920px webp", async () => {
    const png = await sharp({
      create: {
        width: 2400,
        height: 1200,
        channels: 3,
        background: { r: 200, g: 100, b: 50 },
      },
    })
      .png()
      .toBuffer();
    const file = new File([new Uint8Array(png)], "big.png", {
      type: "image/png",
    });

    const processed = await processPropertyPhoto(file);
    const metadata = await sharp(processed).metadata();
    expect(metadata.format).toBe("webp");
    expect(metadata.width).toBe(1920);
  });

  it("rejects files over 5 MB before decoding", async () => {
    const oversized = new File([new Uint8Array(5 * 1024 * 1024 + 1)], "big.png", {
      type: "image/png",
    });
    await expect(processPropertyPhoto(oversized)).rejects.toThrow("5 MB");
  });

  it("rejects non-image content", async () => {
    const text = new File([new TextEncoder().encode("this is not an image, ".repeat(4))], "x.png", {
      type: "image/png",
    });
    await expect(processPropertyPhoto(text)).rejects.toThrow("JPG, PNG, atau WEBP");
  });
});
