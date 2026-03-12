const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected Successfully"))
.catch((error) => console.error("MongoDB Connection Failed:", error.message));



const bookSchema = new mongoose.Schema({

    title: {
        type: String,
        required: true
    },

    author: {
        type: String,
        required: true
    },

    isbn: {
        type: String,
        required: true,
        unique: true
    },

    genre: {
        type: String,
        required: true
    },

    publisher: {
        type: String,
        required: true
    },

    publicationYear: {
        type: Number
    },

    totalCopies: {
        type: Number,
        required: true,
        min: [0, "Total copies must be positive"]
    },

    availableCopies: {
        type: Number
    },

    shelfLocation: {
        type: String
    },

    bookType: {
        type: String,
        enum: ['Reference', 'Circulating']
    },

    status: {
        type: String,
        enum: ['Available', 'Checked Out'],
        default: 'Available'
    }

}, { timestamps: true });



const Book = mongoose.model('Book', bookSchema);



app.post('/books', async (req, res) => {
    try {

        const book = await Book.create(req.body);

        res.status(201).json(book);

    } catch (error) {

        res.status(400).json({ error: error.message });

    }
});



app.get('/books', async (req, res) => {

    try {

        const books = await Book.find();

        res.status(200).json(books);

    } catch (error) {

        res.status(500).json({ error: error.message });

    }

});



app.get('/books/:id', async (req, res) => {

    try {

        const book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({ message: "Book not found" });
        }

        res.status(200).json(book);

    } catch (error) {

        res.status(500).json({ error: error.message });

    }

});



app.put('/books/:id', async (req, res) => {

    try {

        const book = await Book.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!book) {
            return res.status(404).json({ message: "Book not found" });
        }

        res.status(200).json(book);

    } catch (error) {

        res.status(400).json({ error: error.message });

    }

});



app.delete('/books/:id', async (req, res) => {

    try {

        const book = await Book.findByIdAndDelete(req.params.id);

        if (!book) {
            return res.status(404).json({ message: "Book not found" });
        }

        res.status(200).json({ message: "Book deleted successfully" });

    } catch (error) {

        res.status(500).json({ error: error.message });

    }

});



app.get('/books/search', async (req, res) => {

    try {

        const { title, author } = req.query;

        let filter = {};

        if (title) {
            filter.title = { $regex: title, $options: 'i' };
        }

        if (author) {
            filter.author = { $regex: author, $options: 'i' };
        }

        const books = await Book.find(filter);

        res.status(200).json(books);

    } catch (error) {

        res.status(500).json({ error: error.message });

    }

});



app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});