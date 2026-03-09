import express from 'express';
import Member from '../models/Member.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

/**
 * GET /api/members
 * List members with search and pagination
 * Query params: q (search by name), page, limit
 */
router.get('/', async (req, res, next) => {
  try {
    const { q = '', page = 1, limit = 20 } = req.query;
    
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Build search query
    const searchQuery = q.trim() 
      ? { name: { $regex: q.trim(), $options: 'i' } }
      : {};

    // Get total count and items
    const [total, items] = await Promise.all([
      Member.countDocuments(searchQuery),
      Member.find(searchQuery)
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
 * GET /api/members/:id
 * Get a single member by ID
 */
router.get('/:id', async (req, res, next) => {
  try {
    const member = await Member.findById(req.params.id);
    
    if (!member) {
      return res.status(404).json({
        ok: false,
        message: 'Member not found'
      });
    }

    res.json({
      ok: true,
      data: member
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/members
 * Create a new member
 * Body: { name (required), email, phone, active }
 */
router.post('/', async (req, res, next) => {
  try {
    const { name, email, phone, active } = req.body;

    if (!name) {
      return res.status(400).json({
        ok: false,
        message: 'Name is required'
      });
    }

    const member = new Member({
      name,
      email: email ? email.toLowerCase() : undefined,
      phone,
      active: active !== undefined ? active : true
    });

    await member.save();

    res.status(201).json({
      ok: true,
      data: member
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/members/:id
 * Update a member
 * Body: { name, email, phone, active }
 */
router.put('/:id', async (req, res, next) => {
  try {
    const { name, email, phone, active } = req.body;

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email.toLowerCase();
    if (phone !== undefined) updateData.phone = phone;
    if (active !== undefined) updateData.active = active;

    const member = await Member.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!member) {
      return res.status(404).json({
        ok: false,
        message: 'Member not found'
      });
    }

    res.json({
      ok: true,
      data: member
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/members/:id
 * Delete a member
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const member = await Member.findByIdAndDelete(req.params.id);

    if (!member) {
      return res.status(404).json({
        ok: false,
        message: 'Member not found'
      });
    }

    res.json({
      ok: true,
      message: 'Member deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

export default router;





