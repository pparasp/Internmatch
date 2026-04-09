const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    internship: { type: mongoose.Schema.Types.ObjectId, ref: 'Internship', required: true },

    status: {
      type: String,
      enum: [
        'draft',
        'submitted',
        'under_review',
        'shortlisted',
        'interview_scheduled',
        'offered',
        'accepted',
        'rejected',
        'withdrawn',
      ],
      default: 'submitted',
    },

    coverLetter: String,
    resumeUrl: String,
    resumeFilename: String,

    timeline: [
      {
        status: String,
        note: String,
        updatedAt: { type: Date, default: Date.now },
        updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      },
    ],

    interview: {
      scheduledAt: Date,
      type: { type: String, enum: ['phone', 'video', 'in-person', 'technical'] },
      link: String,
      notes: String,
    },

    feedback: {
      rating: { type: Number, min: 1, max: 5 },
      comment: String,
      givenAt: Date,
    },

    matchScore: Number,
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

applicationSchema.index({ applicant: 1, internship: 1 }, { unique: true });
applicationSchema.index({ status: 1 });

module.exports = mongoose.model('Application', applicationSchema);
