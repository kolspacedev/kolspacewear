import { NextResponse } from "next/server";
import { db } from "@/db";
import { admins } from "@/db/schema";
import { eq, or } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { createSession } from "@/lib/auth";

export async function POST(req: Request) {
    try {
      const { identifier, password } = await req.json();
  
      console.log("📥 Login attempt:", { identifier, password });
  
      const user = await db.query.admins.findFirst({
        where: or(
          eq(admins.username, identifier),
          eq(admins.email, identifier)
        ),
      });
  
      console.log("🔎 Found user:", user);
  
      if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 401 });
      }
  
      console.log("🗝️ Comparing password...");
      console.log("Entered:", password);
      console.log("Stored hash:", user.password);
  
      const valid = await bcrypt.compare(password, user.password);
      console.log("Password valid:", valid);
  
      if (!valid) {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
      }
  
      await createSession({
        sub: user.id,
        username: user.username,
        role: user.role,
      });
  
      return NextResponse.json({ success: true });
    } catch (err: any) {
      console.error("❌ Login API error:", err);
      return NextResponse.json(
        { error: "Internal Server Error", detail: err.message },
        { status: 500 }
      );
    }
  }