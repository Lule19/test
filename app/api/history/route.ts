import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import pool from "@/lib/db";

const JWT_SECRET = process.env.JWT_SECRET || "default_fallback_secret_123!";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token");
    if (!token) return NextResponse.json({ error: "Nisi ulogovan" }, { status: 401 });

    const decoded: any = jwt.verify(token.value, JWT_SECRET);
    
    const [rows]: any = await pool.query(
      "SELECT * FROM test_history WHERE user_id = ? ORDER BY created_at DESC", 
      [decoded.id]
    );

    return NextResponse.json(rows, { status: 200 });

  } catch (error: any) {
    return NextResponse.json({ error: "Greška" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token");
    if (!token) return NextResponse.json({ error: "Nisi ulogovan" }, { status: 401 });

    const decoded: any = jwt.verify(token.value, JWT_SECRET);
    
    const { score, total_questions, percentage } = await req.json();

    await pool.query(
      "INSERT INTO test_history (user_id, score, total_questions, percentage) VALUES (?, ?, ?, ?)",
      [decoded.id, score, total_questions, percentage]
    );

    return NextResponse.json({ message: "Spašeno u istoriju!" }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: "Greška" }, { status: 500 });
  }
}
