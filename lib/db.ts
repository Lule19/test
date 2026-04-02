import mysql from 'mysql2/promise';

// Kreiramo konekciju ka tvojoj lokalnoj MySQL bazi (XAMPP/WAMP)
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root', // Po defaultu XAMPP koristi root
  password: '', // Po defaultu XAMPP nema lozinku
  database: 'digitalleather', // Ime baze koje moraš da napraviš u phpMyAdmin-u
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

export default pool;
