const mongoose = require('mongoose');

const PRIORITIES = ['High', 'Medium', 'Low'];
const STATUSES = ['Pending', 'Completed'];
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/; // 24h "HH:mm"

/**
 * One document = one scheduled event.
 * Collection name in MongoDB: "occasions" (Mongoose pluralises the model name).
 */
const occasionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Event owner is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
      match: [TIME_PATTERN, 'Start time must be in HH:mm format'],
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
      match: [TIME_PATTERN, 'End time must be in HH:mm format'],
      validate: {
        // "HH:mm" strings compare correctly as plain text
        validator(value) {
          return !this.startTime || value > this.startTime;
        },
        message: 'End time must be later than start time',
      },
    },
    priority: {
      type: String,
      enum: { values: PRIORITIES, message: 'Priority must be High, Medium or Low' },
      default: 'Medium',
    },
    status: {
      type: String,
      enum: { values: STATUSES, message: 'Status must be Pending or Completed' },
      default: 'Pending',
    },
    category: { type: String, trim: true, default: 'General', maxlength: 50 },
    location: { type: String, trim: true, default: '', maxlength: 120 },
  },
  { timestamps: true } // adds createdAt + updatedAt automatically
);
// Speeds up the priority + date ordering used by GET /api/events
occasionSchema.index({ priority: 1, date: 1, startTime: 1 });
occasionSchema.pre('validate', function (next) {
  if (this.startTime && this.endTime && this.endTime <= this.startTime) {
    this.invalidate('endTime', 'End time must be later than start time');
  }
  next();
});
module.exports = mongoose.model('Occasion', occasionSchema);
module.exports.PRIORITIES = PRIORITIES;
module.exports.STATUSES = STATUSES;
