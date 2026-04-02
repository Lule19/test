import pool from "@/lib/db";
import bcrypt from "bcrypt";

// Funkcija za kreiranje stolova ako ne postoje (Users i TestHistory)
export async function createAuthTables() {
  try {
    // Tabela za korisnike
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role ENUM('user', 'admin') DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Tabela za istoriju testova
    await pool.query(`
      CREATE TABLE IF NOT EXISTS test_history (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        score INT NOT NULL,
        total_questions INT NOT NULL,
        percentage INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    
    // Ubacujemo jednog default Admin-a ako ne postoji niko u bazi
    const [rows]: any = await pool.query('SELECT COUNT(*) as count FROM users');
    if (rows[0].count === 0) {
      const adminPassword = await bcrypt.hash("admin123", 10);
      await pool.query(
        "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
        ["Admin", "admin@admin.com", adminPassword, "admin"]
      );
      console.log("Kreiran podrazumevani Admin: admin@admin.com | Šifra: admin123");
    }
    
    return true;
  } catch (error) {
    console.error("Greška pri kreiranju tabela:", error);
    return false;
  }
}
