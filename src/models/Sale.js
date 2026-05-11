import mongoose from 'mongoose';

const SaleItemSchema = new mongoose.Schema({
  medicineId: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  qty: {
    type: Number,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  }
});

const SaleSchema = new mongoose.Schema({
  customer: {
    type: String,
    default: 'Guest',
  },
  items: [SaleItemSchema],
  total: {
    type: Number,
    required: true,
  },
  date: {
    type: Date,
    default: Date.now,
  }
}, { collection: 'sales' });

export default mongoose.models.Sale || mongoose.model('Sale', SaleSchema);
