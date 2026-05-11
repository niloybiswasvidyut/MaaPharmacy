import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Medicine from '@/models/Medicine';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '50', 10);

    await dbConnect();

    const skip = (page - 1) * limit;

    const [medicines, total] = await Promise.all([
      Medicine.find({}).skip(skip).limit(limit).lean(),
      Medicine.countDocuments({})
    ]);

    return NextResponse.json({
      data: medicines,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Error querying MongoDB:', error);
    return NextResponse.json({ error: 'Failed to fetch medicines data from database' }, { status: 500 });
  }
}
