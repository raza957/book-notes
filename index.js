import express from 'express';
import axios from 'axios';
import pg from 'pg';
import dotenv from 'dotenv';

// Dotenv config ko safely handle karo
try {
    dotenv.config();
} catch (err) {
    console.log('Dotenv config skipped');
}

const app = express();

// Database connection
const db = new pg.Client({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'book-notes',
    password: process.env.DB_PASSWORD || '',
    port: process.env.DB_PORT || 5432,
});

// Database initialize function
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
    }
}

// Database initialize karo
initializeDatabase();

// Middleware
app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));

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

// Add book form
app.get('/add-book', (req, res) => {
    res.render('add-book');
});

// Add book submit
app.post('/add-book', async (req, res) => {
    const { title, author, rating, notes, date_read, cover_id } = req.body;

    try {
        await db.query(
            'INSERT INTO books (title, author, rating, notes, date_read, cover_id) VALUES ($1, $2, $3, $4, $5, $6)',
            [title, author, rating, notes, date_read, cover_id]
        );
        res.redirect('/');
    } catch (err) {
        console.error('Error adding book:', err.message);
        res.status(500).send('Error adding book');
    }
});

// API endpoint to fetch cover from Open Library
app.get('/api/covers/:cover_id', async (req, res) => {
    try {
        const { cover_id } = req.params;

        const response = await axios.get(
            `https://covers.openlibrary.org/b/id/${cover_id}-M.jpg`,
            { responseType: 'stream' }
        );

        if (!response.headers['content-type']?.includes('image')) {
            return res.status(404).send('Image not found');
        }

        res.set('Content-Type', 'image/jpeg');
        response.data.pipe(res);
    } catch (err) {
        console.error('Error fetching cover:', err.message);
        res.status(500).send('Error fetching cover');
    }
});

// Start server - IMPORTANT CHANGE
const PORT = process.env.PORT || 10000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});