import mongoose from 'mongoose';

const issueSchema = new mongoose.Schema({
  member: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Member',
    required: [true, 'Member is required']
  },
  book: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
    required: [true, 'Book is required']
  },
  issuedAt: {
    type: Date,
    default: Date.now
  },
  dueAt: {
    type: Date,
    required: [true, 'Due date is required']
  },
  returnedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

export default mongoose.model('Issue', issueSchema);


