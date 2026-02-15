const mongoose = require('mongoose');

const voteSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      // If anonymous, this might be null, but we need to track if a user voted to prevent duplicates.
      // For anonymous polls, we might track by IP or just trust the user ID if logged in but don't display it.
      // The requirement says "Login users can vote", so we always have a user ID.
      // "Anonymous" just means we don't reveal who voted for what.
      required: true, 
    },
    poll: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Poll',
      required: true,
    },
    optionIndex: {
      type: Number, // Index of the selected option in the poll's options array
    },
    selectedOptions: [
      {
        type: Number, // For multiple choice
      }
    ]
  },
  {
    timestamps: true,
  }
);

// Prevent multiple votes from same user on same poll
voteSchema.index({ user: 1, poll: 1 }, { unique: true });

const Vote = mongoose.model('Vote', voteSchema);

module.exports = Vote;
