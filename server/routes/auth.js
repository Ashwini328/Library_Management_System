import express from 'express';
import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';

const router = express.Router();

/**
 * POST /api/auth/login
 * Login with email and password
 * Returns JWT token on success
 */
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        ok: false,
        message: 'Email and password are required'
      });
    }

    // Find admin by email (case-insensitive)
    const admin = await Admin.findOne({ email: email.toLowerCase() });
    
    if (!admin) {
      return res.status(401).json({
        ok: false,
        message: 'Invalid credentials'
      });
    }

    // Compare password
    const isMatch = await admin.comparePassword(password);
    
    if (!isMatch) {
      return res.status(401).json({
        ok: false,
        message: 'Invalid credentials'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { email: admin.email, id: admin._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES || '2d' }
    );

    res.status(200).json({
      ok: true,
      data: {
        token,
        email: admin.email
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/auth/seed-admin
 * Create the first admin (one-time setup)
 * If admin already exists, returns a message
 */
router.post('/seed-admin', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        ok: false,
        message: 'Email and password are required'
      });
    }

    // Check if any admin exists
    const existingAdmin = await Admin.findOne({ email: email.toLowerCase() });
    
    if (existingAdmin) {
      return res.status(200).json({
        ok: true,
        message: 'Admin already exists'
      });
    }

    // Create new admin (password will be hashed by pre-save hook)
    const admin = new Admin({
      email: email.toLowerCase(),
      password
    });

    await admin.save();

    res.status(200).json({
      ok: true,
      message: 'Admin created successfully'
    });
  } catch (error) {
    next(error);
  }
});

export default router;


