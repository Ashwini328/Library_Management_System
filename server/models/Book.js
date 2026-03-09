import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  author: {
    type: String,
    trim: true
  },
  isbn: {
    type: String,
    unique: true,
    sparse: true, // Allows multiple nulls
    trim: true
  },
  totalCopies: {
    type: Number,
    default: 1,
    min: 0
  },
  availableCopies: {
    type: Number,
    default: 1,
    min: 0
  }
}, {
  timestamps: true
});

export default mongoose.model('Book', bookSchema);


