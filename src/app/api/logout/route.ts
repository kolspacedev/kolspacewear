import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST() {
  const cookieStore = await cookies(); // 👈 await here
  cookieStore.delete("session");       // ✅ now .delete() works

  return NextResponse.json({ success: true });
}
