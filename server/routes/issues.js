import express from 'express';
import Issue from '../models/Issue.js';
import Member from '../models/Member.js';
import Book from '../models/Book.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

/**
 * POST /api/issues/issue
 * Issue a book to a member
 * Body: { memberId, bookId, days=14 }
 * Atomically decreases availableCopies and creates issue
 */
router.post('/issue', async (req, res, next) => {
  try {
    const { memberId, bookId, days = 14 } = req.body;

    if (!memberId || !bookId) {
      return res.status(400).json({
        ok: false,
        message: 'memberId and bookId are required'
      });
    }

    // Verify member and book exist
    const [member, book] = await Promise.all([
      Member.findById(memberId),
      Book.findById(bookId)
    ]);

    if (!member) {
      return res.status(404).json({
        ok: false,
        message: 'Member not found'
      });
    }

    if (!book) {
      return res.status(404).json({
        ok: false,
        message: 'Book not found'
      });
    }

    // Atomically decrease availableCopies only if > 0
    // Using findOneAndUpdate with conditions ensures atomicity
    const updatedBook = await Book.findOneAndUpdate(
      { _id: bookId, availableCopies: { $gt: 0 } },
      { $inc: { availableCopies: -1 } },
      { new: true }
    );

    if (!updatedBook) {
      return res.status(400).json({
        ok: false,
        message: 'No copies available'
      });
    }

    // Calculate due date
    const dueAt = new Date();
    dueAt.setDate(dueAt.getDate() + parseInt(days));

    // Create issue
    const issue = new Issue({
      member: memberId,
      book: bookId,
      dueAt
    });

    await issue.save();

    // Populate and return
    await issue.populate('member', 'name');
    await issue.populate('book', 'title');

    res.status(201).json({
      ok: true,
      data: issue
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/issues/return
 * Return a book (mark issue as returned)
 * Body: { issueId }
 * Atomically increases availableCopies
 */
router.post('/return', async (req, res, next) => {
  try {
    const { issueId } = req.body;

    if (!issueId) {
      return res.status(400).json({
        ok: false,
        message: 'issueId is required'
      });
    }

    // Find issue
    const issue = await Issue.findById(issueId);

    if (!issue) {
      return res.status(404).json({
        ok: false,
        message: 'Issue not found'
      });
    }

    // Check if already returned
    if (issue.returnedAt) {
      return res.status(400).json({
        ok: false,
        message: 'Book already returned'
      });
    }

    // Set returnedAt and atomically increase availableCopies
    issue.returnedAt = new Date();
    await issue.save();

    // Increase availableCopies (atomic operation)
    await Book.findByIdAndUpdate(
      issue.book,
      { $inc: { availableCopies: 1 } }
    );

    // Populate and return
    await issue.populate('member', 'name');
    await issue.populate('book', 'title');

    res.json({
      ok: true,
      data: issue
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/issues
 * List issues with filtering and pagination
 * Query params: status (active|returned|all), page, limit
 */
router.get('/', async (req, res, next) => {
  try {
    const { status = 'all', page = 1, limit = 20 } = req.query;
    
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Build query based on status
    let query = {};
    if (status === 'active') {
      query.returnedAt = null;
    } else if (status === 'returned') {
      query.returnedAt = { $ne: null };
    }
    // 'all' means no filter

    // Get total count and items
    const [total, items] = await Promise.all([
      Issue.countDocuments(query),
      Issue.find(query)
        .populate('member', 'name')
        .populate('book', 'title')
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
 * GET /api/issues/stats
 * Get dashboard statistics
 * Returns: members count, active issues count, returned count, available books sum
 */
router.get('/stats', async (req, res, next) => {
  try {
    const [members, issuedActive, returnedCount, availableBooks] = await Promise.all([
      Member.countDocuments(),
      Issue.countDocuments({ returnedAt: null }),
      Issue.countDocuments({ returnedAt: { $ne: null } }),
      Book.aggregate([
        { $group: { _id: null, total: { $sum: '$availableCopies' } } }
      ])
    ]);

    res.json({
      ok: true,
      data: {
        members,
        issuedActive,
        returnedCount,
        availableBooks: availableBooks[0]?.total || 0
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;








