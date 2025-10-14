async function initializeDatabase() {
  try {
    await db.connect();
    console.log('✅ Database connected successfully!');
    
    await db.query(`
      CREATE TABLE IF NOT EXISTS books (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        author VARCHAR(255),
        rating INTEGER,
        notes TEXT,
        date_read DATE,
        cover_id VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('📚 Books table ready!');
  } catch (err) {
    console.error('❌ Database connection error:', err.message);
    // ❗ Don't exit here — let the server keep running so Render detects the port
  }
}
