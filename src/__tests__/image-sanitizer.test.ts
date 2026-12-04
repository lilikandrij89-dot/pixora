import { describe, it, expect } from "vitest";
import { validateImageMagicBytes } from "@/lib/security/image-sanitizer";

describe("validateImageMagicBytes", () => {
  it("rejects buffers smaller than 16 bytes", () => {
    const smallBuffer = Buffer.from([0x01, 0x02, 0x03]);
    const result = validateImageMagicBytes(smallBuffer);
    expect(result.valid).toBe(false);
    expect(result.detectedMime).toBeNull();
    expect(result.error).toContain("занадто малий");
  });

  it("detects valid JPEG files", () => {
    const jpegBuffer = Buffer.alloc(32);
    jpegBuffer[0] = 0xff;
    jpegBuffer[1] = 0xd8;
    jpegBuffer[2] = 0xff;
    const result = validateImageMagicBytes(jpegBuffer);
    expect(result.valid).toBe(true);
    expect(result.detectedMime).toBe("image/jpeg");
  });

  it("detects valid PNG files", () => {
    const pngBuffer = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
      0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01,
    ]);
    const result = validateImageMagicBytes(pngBuffer);
    expect(result.valid).toBe(true);
    expect(result.detectedMime).toBe("image/png");
  });

  it("detects valid WebP files", () => {
    const webpBuffer = Buffer.alloc(32);
    webpBuffer.write("RIFF", 0, 4, "ascii");
    webpBuffer.write("WEBP", 8, 4, "ascii");
    const result = validateImageMagicBytes(webpBuffer);
    expect(result.valid).toBe(true);
    expect(result.detectedMime).toBe("image/webp");
  });

  it("detects valid GIF files", () => {
    const gifBuffer = Buffer.alloc(32);
    gifBuffer.write("GIF89a", 0, 6, "ascii");
    const result = validateImageMagicBytes(gifBuffer);
    expect(result.valid).toBe(true);
    expect(result.detectedMime).toBe("image/gif");
  });

  it("blocks executable files (EXE / MZ)", () => {
    const exeBuffer = Buffer.alloc(32);
    exeBuffer[0] = 0x4d; // 'M'
    exeBuffer[1] = 0x5a; // 'Z'
    const result = validateImageMagicBytes(exeBuffer);
    expect(result.valid).toBe(false);
    expect(result.detectedMime).toBeNull();
    expect(result.error).toContain("EXE/DLL");
  });

  it("blocks Linux ELF binaries", () => {
    const elfBuffer = Buffer.alloc(32);
    elfBuffer[0] = 0x7f;
    elfBuffer[1] = 0x45;
    elfBuffer[2] = 0x4c;
    elfBuffer[3] = 0x46;
    const result = validateImageMagicBytes(elfBuffer);
    expect(result.valid).toBe(false);
    expect(result.detectedMime).toBeNull();
    expect(result.error).toContain("ELF");
  });

  it("blocks PHP scripts disguised as images", () => {
    const phpBuffer = Buffer.alloc(40);
    phpBuffer.write("<?php echo 'hacked'; ?>", 0, "ascii");
    const result = validateImageMagicBytes(phpBuffer);
    expect(result.valid).toBe(false);
    expect(result.detectedMime).toBeNull();
    expect(result.error).toContain("шкідливий скрипт");
  });

  it("blocks HTML/JavaScript scripts disguised as images", () => {
    const htmlBuffer = Buffer.alloc(50);
    htmlBuffer.write("<script>alert(1)</script>", 0, "ascii");
    const result = validateImageMagicBytes(htmlBuffer);
    expect(result.valid).toBe(false);
    expect(result.detectedMime).toBeNull();
    expect(result.error).toContain("шкідливий скрипт");
  });

  it("blocks ZIP archives", () => {
    const zipBuffer = Buffer.alloc(32);
    zipBuffer[0] = 0x50; // P
    zipBuffer[1] = 0x4b; // K
    zipBuffer[2] = 0x03;
    zipBuffer[3] = 0x04;
    const result = validateImageMagicBytes(zipBuffer);
    expect(result.valid).toBe(false);
    expect(result.detectedMime).toBeNull();
    expect(result.error).toContain("ZIP/JAR");
  });
});
