import mongoose from 'mongoose';

const MedicineSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
  },
  brand_name: {
    type: String,
    required: true,
  },
  generic: {
    type: String,
  },
  dosage_form: {
    type: String,
  },
  strength: {
    type: String,
  },
  manufacturer: {
    type: String,
  },
  price: {
    type: String,
  }
}, { collection: 'medicine' });

export default mongoose.models.Medicine || mongoose.model('Medicine', MedicineSchema);
