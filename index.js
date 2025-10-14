import express from 'express';
import axios from 'axios';
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

// Database connection
const db = new pg.Client({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

// 🔥 YEH NAYA CODE ADD KARO 🔥
async function initializeDatabase() {
    try {
        await db.connect();
        console.log('Database connected successfully!');
        
        // Books table create karo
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
        console.log('Books table ready hai!');
    } catch (err) {
        console.error('Database connection error:', err.message);
        process.exit(1);
    }
}

// 🔥 Database initialize karo
initializeDatabase();
// 🔥 UPAR WALA CODE ADD KARO 🔥

// Middleware
app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));

// Baaki sab code waisa hi rahega...
// Home route
app.get('/', async (req, res) => {
    try {
        const sortBy = req.query.sort || 'created_at';
        const validSorts = ['title', 'rating', 'date_read', 'created_at'];

        if (!validSorts.includes(sortBy)) {
            return res.status(400).send('Invalid sort parameter');
        }

        const query = `SELECT * FROM books ORDER BY ${sortBy} DESC`;
        const { rows: books } = await db.query(query);

        res.render('index.ejs', { books, sortBy });
    } catch (err) {
        console.error('Error fetching books:', err.message);
        res.status(500).send('Server Error');
    }
});

// ... baaki sab code same