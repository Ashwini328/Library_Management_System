import express from 'express';
import Book from '../models/Book.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

/**
 * GET /api/books
 * List books with search and pagination
 * Query params: q (search by title), page, limit
 */
router.get('/', async (req, res, next) => {
  try {
    const { q = '', page = 1, limit = 20 } = req.query;
    
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Build search query
    const searchQuery = q.trim() 
      ? { title: { $regex: q.trim(), $options: 'i' } }
      : {};

    // Get total count and items
    const [total, items] = await Promise.all([
      Book.countDocuments(searchQuery),
      Book.find(searchQuery)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
    ]);

    res.json({
      ok: true,
      data: {
        items,
        total,
        page: pageNum,
        limit: limitNum
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/books/:id
 * Get a single book by ID
 */
router.get('/:id', async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    
    if (!book) {
      return res.status(404).json({
        ok: false,
        message: 'Book not found'
      });
    }

    res.json({
      ok: true,
      data: book
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/books
 * Create a new book
 * Body: { title (required), author, isbn, totalCopies }
 * On create, availableCopies = totalCopies
 */
router.post('/', async (req, res, next) => {
  try {
    const { title, author, isbn, totalCopies = 1 } = req.body;

    if (!title) {
      return res.status(400).json({
        ok: false,
        message: 'Title is required'
      });
    }

    const book = new Book({
      title,
      author,
      isbn,
      totalCopies: Math.max(0, parseInt(totalCopies) || 1),
      availableCopies: Math.max(0, parseInt(totalCopies) || 1) // Set equal to totalCopies
    });

    await book.save();

    res.status(201).json({
      ok: true,
      data: book
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/books/:id
 * Update a book
 * Body: { title, author, isbn, totalCopies }
 * Keeps availableCopies within 0..totalCopies
 */
router.put('/:id', async (req, res, next) => {
  try {
    const { title, author, isbn, totalCopies } = req.body;

    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        ok: false,
        message: 'Book not found'
      });
    }

    // Update fields
    if (title !== undefined) book.title = title;
    if (author !== undefined) book.author = author;
    if (isbn !== undefined) book.isbn = isbn;
    
    // Handle totalCopies change
    if (totalCopies !== undefined) {
      const newTotal = Math.max(0, parseInt(totalCopies));
      book.totalCopies = newTotal;
      
      // Adjust availableCopies if needed
      // If totalCopies decreased, availableCopies can't exceed it
      if (book.availableCopies > newTotal) {
        book.availableCopies = newTotal;
      }
    }

    await book.save();

    res.json({
      ok: true,
      data: book
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/books/:id
 * Delete a book
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);

    if (!book) {
      return res.status(404).json({
        ok: false,
        message: 'Book not found'
      });
    }

    res.json({
      ok: true,
      message: 'Book deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

export default router;








