import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Medicine from '@/models/Medicine';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query) {
      return NextResponse.json({ data: [] });
    }

    await dbConnect();

    // Use a case-insensitive regex search on the brand_name field
    // Limit to 10 to keep the dropdown fast and concise
    const medicines = await Medicine.find({
      brand_name: { $regex: query, $options: 'i' }
    }).limit(10).lean();

    return NextResponse.json({ data: medicines });
  } catch (error) {
    console.error('Error querying MongoDB for search:', error);
    return NextResponse.json({ error: 'Failed to search medicines' }, { status: 500 });
  }
}
