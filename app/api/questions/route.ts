import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import pool from "@/lib/db";

const JWT_SECRET = process.env.JWT_SECRET || "default_fallback_secret_123!";

// Funkcija za proveru Admina iz Cookie-ja
async function checkIsAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token");
  if (!token) return false;
  try {
    const decoded: any = jwt.verify(token.value, JWT_SECRET);
    return decoded.role === 'admin';
  } catch (e) {
    return false;
  }
}

export async function GET() {
  try {
    const [rows] = await pool.query('SELECT * FROM questions ORDER BY id ASC');
    return NextResponse.json(rows, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: "Greška baze: " + error.message }, { status: 500 });
  }
}

// 2. POST METODA - Dozvoljena samo Adminima
export async function POST(request: Request) {
  try {
    const isAdmin = await checkIsAdmin();
    if (!isAdmin) {
      return NextResponse.json({ error: "Samo admin može da dodaje pitanja!" }, { status: 403 });
    }

    const body = await request.json();
    
    // SQL upit za unos podataka
    const [result] = await pool.query(
      'INSERT INTO questions (category, question, option_a, option_b, option_c, option_d, correct_option, explanation) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [body.category, body.question, body.option_a, body.option_b, body.option_c, body.option_d, body.correct_option, body.explanation]
    );

    const newId = (result as any).insertId;

    return NextResponse.json({ id: newId, ...body }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: "Greška baze: " + error.message }, { status: 500 });
  }
}
