import { NextResponse } from "next/server";
import { ROOM_COOKIE } from "@/lib/access";

// The QR points here with the room key; it becomes a cookie and the key leaves the URL.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const res = NextResponse.redirect(new URL("/sala", url));
  const key = url.searchParams.get("k");
  if (key) res.cookies.set(ROOM_COOKIE, key, { httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 3, path: "/" });
  return res;
}
