import mongoose from 'mongoose';

const EmployeeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    required: true,
  },
  shift: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['Active', 'On Leave', 'Inactive'],
    default: 'Active',
  },
  phone: {
    type: String,
  },
  email: {
    type: String,
  },
  joinDate: {
    type: Date,
    default: Date.now,
  }
}, { collection: 'employees' });

export default mongoose.models.Employee || mongoose.model('Employee', EmployeeSchema);
