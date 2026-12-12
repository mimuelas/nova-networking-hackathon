import { cookies } from "next/headers";

export const ROOM_COOKIE = "rk";

/** The room pages show real people: they open only with the key the QR carries. */
export async function roomAllowed(): Promise<boolean> {
  const key = process.env.ROOM_KEY;
  if (!key) return process.env.NODE_ENV !== "production";
  return (await cookies()).get(ROOM_COOKIE)?.value === key;
}
