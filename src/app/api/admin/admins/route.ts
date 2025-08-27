import { NextResponse } from "next/server";
import { db } from "@/db";
import { admins } from "@/db/schema"; // assuming you have admins table
import { desc, eq } from "drizzle-orm";

// GET all admins
export async function GET() {
  try {
    const adminList = await db
      .select()
      .from(admins)
      .orderBy(desc(admins.createdAt));

    return NextResponse.json(adminList);
  } catch (error) {
    console.error("❌ Error fetching admins:", error);
    return NextResponse.json({ error: "Failed to load admins" }, { status: 500 });
  }
}

// POST new admin
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { username, email, password, fullName, role } = body;

    if (!username || !email || !password) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const [newAdmin] = await db
      .insert(admins)
      .values({
        username,
        email,
        password, // TODO: hash before saving!
        fullName,
        role,
      })
      .returning();

    return NextResponse.json(newAdmin, { status: 201 });
  } catch (error) {
    console.error("❌ Error creating admin:", error);
    return NextResponse.json({ error: "Failed to create admin" }, { status: 500 });
  }
}
