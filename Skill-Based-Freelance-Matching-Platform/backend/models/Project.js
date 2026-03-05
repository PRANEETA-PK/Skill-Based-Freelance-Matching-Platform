 
// backend/models/Project.js
const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['web-development', 'mobile-development', 'design', 'writing', 'marketing', 'data-science', 'other']
  },
  budget: {
    min: {
      type: Number,
      required: true
    },
    max: {
      type: Number,
      required: true
    }
  },
  duration: {
    type: String,
    required: true,
    enum: ['less-than-1-week', '1-2-weeks', '2-4-weeks', '1-3-months', 'more-than-3-months']
  },
  skills: [{
    type: String,
    required: true
  }],
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  freelancer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  status: {
    type: String,
    enum: ['open', 'in-progress', 'completed', 'cancelled'],
    default: 'open'
  },
  proposals: [{
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    coverLetter: {
      type: String,
      required: true
    },
    bidAmount: {
      type: Number,
      required: true
    },
    deliveryTime: {
      type: String,
      required: true
    },
    submittedAt: {
      type: Date,
      default: Date.now
    }
  }],
  attachments: [String],
  milestones: [{
    title: String,
    description: String,
    amount: Number,
    completed: {
      type: Boolean,
      default: false
    },

    completedAt: Date
  }],
  
  // Add to the existing Project schema after milestones:
outcome: {
  submitted: {
    type: Boolean,
    default: false
  },
  submittedAt: Date,
  description: String,
  files: [String], // Array of file names
  clientReviewed: {
    type: Boolean,
    default: false
  },
  clientApproved: {
    type: Boolean,
    default: false
  },
  reviewedAt: Date,
  reviewNotes: String
},
paymentCompleted: {
  type: Boolean,
  default: false
},
paymentId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'Payment'
},
  completedAt: Date,
  rating: {
    clientRating: Number,
    freelancerRating: Number,
    clientReview: String,
    freelancerReview: String
  }
}, {
  timestamps: true
});

// Index for better search performance
projectSchema.index({ title: 'text', description: 'text' });
projectSchema.index({ category: 1, status: 1 });
projectSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Project', projectSchema);