import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Customer from '@/models/Customer';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const phone = searchParams.get('phone');

    await dbConnect();

    if (phone) {
      const customer = await Customer.findOne({ phone }).lean();
      return NextResponse.json({ data: customer });
    }

    const customers = await Customer.find({}).sort({ lastVisit: -1 }).lean();
    return NextResponse.json({ data: customers });
  } catch (error) {
    console.error('Error fetching customers:', error);
    return NextResponse.json({ error: 'Failed to fetch customers' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, phone, email } = body;

    if (!name || !phone) {
      return NextResponse.json({ error: 'Name and phone are required' }, { status: 400 });
    }

    await dbConnect();

    // Check if customer already exists
    const existing = await Customer.findOne({ phone });
    if (existing) {
      return NextResponse.json({ error: 'Customer with this phone number already exists' }, { status: 400 });
    }

    const customer = new Customer({ name, phone, email });
    await customer.save();

    return NextResponse.json({ success: true, data: customer }, { status: 201 });
  } catch (error) {
    console.error('Error creating customer:', error);
    return NextResponse.json({ error: 'Failed to create customer' }, { status: 500 });
  }
}
