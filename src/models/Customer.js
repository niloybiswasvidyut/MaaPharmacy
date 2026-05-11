import mongoose from 'mongoose';

const CustomerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  phone: {
    type: String,
    required: true,
    unique: true,
  },
  email: {
    type: String,
  },
  lastVisit: {
    type: Date,
    default: Date.now,
  }
}, { collection: 'customers' });

export default mongoose.models.Customer || mongoose.model('Customer', CustomerSchema);
