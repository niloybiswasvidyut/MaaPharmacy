import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Sale from '@/models/Sale';

export async function POST(request) {
  try {
    const body = await request.json();
    const { customer, items, total } = body;

    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'No items in cart' }, { status: 400 });
    }

    await dbConnect();

    const sale = new Sale({
      customer: customer || 'Guest',
      items: items.map(item => ({
        medicineId: item.id,
        name: item.name,
        qty: item.qty,
        price: parseFloat(item.price) || 0
      })),
      total: parseFloat(total) || 0
    });

    await sale.save();

    return NextResponse.json({ success: true, sale }, { status: 201 });
  } catch (error) {
    console.error('Error recording sale:', error);
    return NextResponse.json({ error: 'Failed to record sale' }, { status: 500 });
  }
}
