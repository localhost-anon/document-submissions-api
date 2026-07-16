import { BadRequest } from "./errors";

export interface Cursor {
  createdAt: string; 
  id: string;
}

export const encodeCursor = (c: Cursor): string =>
  Buffer.from(JSON.stringify(c), "utf8").toString("base64url");

export const decodeCursor = (raw: string): Cursor => {
  try {
    const parsed = JSON.parse(Buffer.from(raw, "base64url").toString("utf8"));
    if (
      typeof parsed?.createdAt !== "string" ||
      typeof parsed?.id !== "string"
    ) {
      throw new Error("bad shape");
    }
    return { createdAt: parsed.createdAt, id: parsed.id };
  } catch {
    throw BadRequest("invalid cursor");
  }
};
