const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email'],
    },
    password: { type: String, minlength: 6 },
    role: { type: String, enum: ['student', 'employer', 'admin'], default: 'student' },
    avatar: String,

    // Student profile
    profile: {
      headline: String,
      bio: String,
      skills: [String],
      interests: [String],
      education: [
        {
          institution: String,
          degree: String,
          field: String,
          from: Date,
          to: Date,
          current: Boolean,
        },
      ],
      experience: [
        {
          title: String,
          company: String,
          from: Date,
          to: Date,
          current: Boolean,
          description: String,
        },
      ],
      location: String,
      linkedin: String,
      github: String,
      portfolio: String,
      gpa: Number,
      graduationYear: Number,
    },

    // Resume
    resume: {
      filename: String,
      url: String,
      uploadedAt: Date,
      parsed: Boolean,
      parsedData: mongoose.Schema.Types.Mixed,
    },

    // Preferences for matching
    preferences: {
      roles: [String],
      industries: [String],
      locations: [String],
      remote: { type: Boolean, default: false },
      minStipend: Number,
    },

    notifications: [
      {
        type: { type: String },
        message: String,
        read: { type: Boolean, default: false },
        createdAt: { type: Date, default: Date.now },
        link: String,
      },
    ],

    isEmailVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    lastLogin: Date,

    // Cognito sub for AWS mode
    cognitoSub: String,
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.cognitoSub;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
