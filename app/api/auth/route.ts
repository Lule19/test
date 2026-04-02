import { NextResponse } from "next/server";
import { createAuthTables } from "@/lib/authSetup";
import pool from "@/lib/db";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { serialize } from "cookie";

const JWT_SECRET = process.env.JWT_SECRET || "default_fallback_secret_123!"; // Praksa nalaže da se ovo vuče iz .env

export async function POST(req: Request) {
  try {
    const { action, email, password, name } = await req.json();

    // Inicijalizuj tabele pri prvom pozivu (samo za tvoje testiranje)
    await createAuthTables();

    // 1. REGISTRACIJA
    if (action === "register") {
      if (!name || !email || !password) return NextResponse.json({ error: "Popuni sva polja" }, { status: 400 });

      // Proveri da li postoji
      const [existing]: any = await pool.query("SELECT id FROM users WHERE email = ?", [email]);
      if (existing.length > 0) return NextResponse.json({ error: "Email već postoji!" }, { status: 400 });

      const hashedPassword = await bcrypt.hash(password, 10);
      await pool.query(
        "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
        [name, email, hashedPassword]
      );
      
      return NextResponse.json({ message: "Uspešna registracija! Sada se uloguj." }, { status: 201 });
    }

    // 2. LOGIN
    else if (action === "login") {
      if (!email || !password) return NextResponse.json({ error: "Unesi email i šifru" }, { status: 400 });

      const [users]: any = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
      if (users.length === 0) return NextResponse.json({ error: "Korisnik ne postoji" }, { status: 404 });

      const user = users[0];
      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) return NextResponse.json({ error: "Pogrešna šifra" }, { status: 401 });

      // Kreiraj Token (Kućicu) koji pamti ko je ulogovan
      const token = jwt.sign({ id: user.id, name: user.name, role: user.role }, JWT_SECRET, { expiresIn: "10h" });

      // Spakuj token u Cookie
      const serializedCookie = serialize("auth_token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 36000, 
        path: "/",
      });

      const response = NextResponse.json({ 
        message: "Uspešan login!", 
        user: { id: user.id, name: user.name, role: user.role } 
      });
      response.headers.append("Set-Cookie", serializedCookie);

      return response;
    }

  } catch (error: any) {
    return NextResponse.json({ error: "Greška servera: " + error.message }, { status: 500 });
  }
}

// 3. LOGOUT (brise Cookie)
export async function DELETE() {
  const serializedCookie = serialize("auth_token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: -1, // Briše trenutno
    path: "/",
  });

  const response = NextResponse.json({ message: "Odjavljen" }, { status: 200 });
  response.headers.append("Set-Cookie", serializedCookie);
  return response;
}
