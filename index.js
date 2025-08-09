import express from 'express';
import axios from 'axios';
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config(); // config ko pehle run karo

const app = express();

// Database connection
const db = new pg.Client({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

db.connect().catch(err => {
    console.error('Database connection error:', err.message);
    process.exit(1);
});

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

// API endpoint to fetch cover from Open Library (FIXED)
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

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
