import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    role: { type: String, enum: ['user', 'moderator', 'admin'], default: 'user' },
    avatar: { type: String, default: '' },
    preferredLang: { type: String, default: 'en' },
    targetExams: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Exam' }],
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
    membershipPlan: { type: String, enum: ['free', 'basic', 'pro'], default: 'free' },
    membershipExpiresAt: { type: Date, default: null },
    usage: {
      mockTestsThisMonth: { type: Number, default: 0 },
      chatMessagesToday: { type: Number, default: 0 },
      fullSolutionsToday: { type: Number, default: 0 },
      lastDailyReset: { type: Date, default: Date.now },
      lastMonthlyReset: { type: Date, default: Date.now },
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

export default mongoose.model('User', userSchema);
