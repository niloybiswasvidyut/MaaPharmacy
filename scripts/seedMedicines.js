const mongoose = require('mongoose');
const fs = require('fs/promises');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sad_project';

const MedicineSchema = new mongoose.Schema({
  id: String,
  brand_name: String,
  generic: String,
  dosage_form: String,
  strength: String,
  manufacturer: String,
  price: String
}, { collection: 'medicine' });

const Medicine = mongoose.models.Medicine || mongoose.model('Medicine', MedicineSchema);

async function seedDB() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    console.log('Clearing existing medicines...');
    await Medicine.deleteMany({});

    console.log('Reading medicine.json...');
    const filePath = path.join(__dirname, '..', 'scraper', 'medicine.json');
    const fileContents = await fs.readFile(filePath, 'utf8');
    const allMedicines = JSON.parse(fileContents);

    console.log(`Processing ${allMedicines.length} records...`);
    const formattedMedicines = allMedicines.map(m => {
      let priceStr = m['package container'] || m['Package Size'] || '';
      let rawPrice = priceStr.split('৳').pop() || '';
      let price = rawPrice.replace(/[^\d.]/g, '').trim();
      if (!price) price = 'N/A';
      
      return {
        id: (m['brand id'] || Math.random()).toString(),
        brand_name: m['brand name'],
        generic: m['generic'],
        dosage_form: m['dosage form'],
        strength: m['strength'],
        manufacturer: m['manufacturer'] || 'Unknown',
        price: price
      };
    });

    console.log('Inserting records into MongoDB (this might take a moment)...');
    await Medicine.insertMany(formattedMedicines);
    
    console.log('Successfully seeded MongoDB database!');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding database:', err);
    process.exit(1);
  }
}

seedDB();
