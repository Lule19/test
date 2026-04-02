import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import pool from "@/lib/db";

const JWT_SECRET = process.env.JWT_SECRET || "default_fallback_secret_123!";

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

// 3. DELETE METODA - Briše iz MySQL baze (Samo Admini)
export async function DELETE(request: Request, context: any) {
  try {
    const isAdmin = await checkIsAdmin();
    if (!isAdmin) {
      return NextResponse.json({ error: "Samo admin može da briše pitanja!" }, { status: 403 });
    }

    const { id } = await context.params;
    const questionId = parseInt(id, 10);

    const [result] = await pool.query('DELETE FROM questions WHERE id = ?', [questionId]);
    
    if ((result as any).affectedRows === 0) {
       return NextResponse.json({ error: "Pitanje nije pronađeno!" }, { status: 404 });
    }

    return NextResponse.json({ message: "Uspešno obrisano" }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: "Greška baze: " + error.message }, { status: 500 });
  }
}
