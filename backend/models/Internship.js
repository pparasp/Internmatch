const mongoose = require('mongoose');

const internshipSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    companyLogo: String,
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    description: { type: String, required: true },
    responsibilities: [String],
    requirements: [String],
    niceToHave: [String],

    skills: [{ type: String, lowercase: true }],
    industry: String,
    category: String,

    location: { type: String, required: true },
    isRemote: { type: Boolean, default: false },
    isHybrid: { type: Boolean, default: false },

    type: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'volunteer'],
      default: 'full-time',
    },
    duration: { value: Number, unit: { type: String, enum: ['weeks', 'months'] } },

    stipend: {
      amount: Number,
      currency: { type: String, default: 'USD' },
      period: { type: String, enum: ['month', 'week', 'year', 'total'] },
      isPaid: { type: Boolean, default: true },
    },

    openings: { type: Number, default: 1 },
    deadline: Date,
    startDate: Date,

    status: {
      type: String,
      enum: ['active', 'paused', 'closed', 'draft'],
      default: 'active',
    },

    tags: [String],
    views: { type: Number, default: 0 },
    applicationCount: { type: Number, default: 0 },

    // AI matching score fields (populated per user query)
    matchScore: { type: Number, min: 0, max: 100 },
  },
  { timestamps: true }
);

internshipSchema.index({ skills: 1 });
internshipSchema.index({ status: 1, deadline: 1 });
internshipSchema.index({ company: 'text', title: 'text', description: 'text' });

module.exports = mongoose.model('Internship', internshipSchema);
