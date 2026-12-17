import { mkdir, writeFile, unlink } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { HttpError } from "@/lib/guards";

export const AVATAR_DIR = path.join(process.cwd(), "uploads", "avatars");

const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const MAX_SIZE = 2 * 1024 * 1024;
const PREFIX = "/api/avatars/";

function validSignature(buf: Buffer, ext: string) {
  if (ext === "jpg") return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (ext === "png") return buf.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  return buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP";
}

export function getFile(form: FormData, key: string): File | null {
  const value = form.get(key);
  return value instanceof File && value.size > 0 ? value : null;
}

export async function saveAvatar(file: File): Promise<string> {
  const ext = TYPES[file.type];
  if (!ext) throw new HttpError(400, "Photo must be JPG, PNG or WebP");
  if (file.size > MAX_SIZE) throw new HttpError(400, "Photo must be under 2 MB");
  const buf = Buffer.from(await file.arrayBuffer());
  if (!validSignature(buf, ext)) throw new HttpError(400, "Invalid image file");
  await mkdir(AVATAR_DIR, { recursive: true });
  const name = `${randomUUID()}.${ext}`;
  await writeFile(path.join(AVATAR_DIR, name), buf);
  return PREFIX + name;
}

export async function deleteAvatar(url: string | null | undefined) {
  if (!url || !url.startsWith(PREFIX)) return;
  const name = url.slice(PREFIX.length);
  if (!/^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(name)) return;
  await unlink(path.join(AVATAR_DIR, name)).catch(() => {});
}
