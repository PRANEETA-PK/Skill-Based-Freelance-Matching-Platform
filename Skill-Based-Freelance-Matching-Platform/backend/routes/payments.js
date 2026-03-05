// backend/routes/payments.js
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const auth = require('../middleware/auth');

const router = express.Router();

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../uploads/payment-proofs');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `payment-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const fileFilter = (req, file, cb) => {
  // Allow only images
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Payment Schema (you can create a separate model if needed)
const Payment = require('../models/Payment');

// Submit payment proof
router.post('/submit-proof', auth, upload.single('paymentProof'), async (req, res) => {
  try {
    console.log('=== PAYMENT PROOF SUBMISSION ===');
    console.log('User:', req.user.email);
    console.log('Body:', req.body);
    console.log('File:', req.file ? req.file.filename : 'No file');

    const { projectId, freelancerId, amount, transactionId, paymentMethod } = req.body;

    // Validate required fields
    if (!projectId || !freelancerId || !amount || !transactionId) {
      return res.status(400).json({ 
        message: 'Missing required fields' 
      });
    }

    if (!req.file) {
      return res.status(400).json({ 
        message: 'Payment proof image is required' 
      });
    }

    // Create payment record
    const paymentData = {
      client: req.user._id,
      freelancer: freelancerId,
      project: projectId,
      amount: parseFloat(amount),
      transactionId: transactionId.trim(),
      paymentMethod: paymentMethod || 'upi',
      proofImage: req.file.filename,
      status: 'pending', // pending, verified, rejected
      submittedAt: new Date()
    };

    const payment = new Payment(paymentData);
    await payment.save();

    console.log('✅ Payment proof submitted successfully:', payment._id);

    res.status(201).json({
      success: true,
      message: 'Payment proof submitted successfully',
      paymentId: payment._id,
      status: 'pending'
    });

  } catch (error) {
    console.error('❌ Payment submission error:', error);
    
    // Delete uploaded file if there was an error
    if (req.file) {
      const filePath = path.join(uploadsDir, req.file.filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ 
        message: 'File too large. Maximum size is 5MB' 
      });
    }

    res.status(500).json({ 
      message: 'Server error submitting payment proof',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Get payment history for user
router.get('/history', auth, async (req, res) => {
  try {
    let filter = {};
    
    if (req.user.role === 'client') {
      filter.client = req.user._id;
    } else if (req.user.role === 'freelancer') {
      filter.freelancer = req.user._id;
    }

    const payments = await Payment.find(filter)
      .populate('project', 'title')
      .populate('client', 'name email')
      .populate('freelancer', 'name email')
      .sort({ createdAt: -1 });

    res.json(payments);
  } catch (error) {
    console.error('Get payment history error:', error);
    res.status(500).json({ message: 'Server error fetching payment history' });
  }
});

// Get payment details
router.get('/:id', auth, async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('project', 'title description')
      .populate('client', 'name email')
      .populate('freelancer', 'name email');

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    // Check if user has permission to view this payment
    const hasPermission = 
      payment.client._id.toString() === req.user._id.toString() ||
      payment.freelancer._id.toString() === req.user._id.toString() ||
      req.user.role === 'admin';

    if (!hasPermission) {
      return res.status(403).json({ message: 'Not authorized to view this payment' });
    }

    res.json(payment);
  } catch (error) {
    console.error('Get payment details error:', error);
    res.status(500).json({ message: 'Server error fetching payment details' });
  }
});

// Admin: Get all payments
router.get('/admin/all', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { status, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    let filter = {};
    if (status && status !== 'all') {
      filter.status = status;
    }

    const payments = await Payment.find(filter)
      .populate('project', 'title')
      .populate('client', 'name email')
      .populate('freelancer', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Payment.countDocuments(filter);

    res.json({
      payments,
      currentPage: parseInt(page),
      totalPages: Math.ceil(total / limit),
      totalPayments: total
    });
  } catch (error) {
    console.error('Admin get payments error:', error);
    res.status(500).json({ message: 'Server error fetching payments' });
  }
});

// Admin: Update payment status
router.patch('/admin/:id/status', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { status, notes } = req.body;

    if (!['pending', 'verified', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    payment.status = status;
    if (notes) payment.adminNotes = notes;
    payment.verifiedAt = status === 'verified' ? new Date() : null;
    payment.verifiedBy = status === 'verified' ? req.user._id : null;

    await payment.save();

    res.json({
      success: true,
      message: `Payment ${status} successfully`,
      payment
    });
  } catch (error) {
    console.error('Update payment status error:', error);
    res.status(500).json({ message: 'Server error updating payment status' });
  }
});

// Serve payment proof images
router.get('/proof/:filename', (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(uploadsDir, filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ message: 'File not found' });
  }

  res.sendFile(filePath);
});

module.exports = router;