import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Employee from '@/models/Employee';

export async function GET() {
  try {
    await dbConnect();
    const employees = await Employee.find({}).sort({ joinDate: -1 }).lean();
    
    // Ensure _id is a string for the frontend
    const formattedEmployees = employees.map(emp => ({
      ...emp,
      _id: emp._id.toString()
    }));

    return NextResponse.json({ data: formattedEmployees });
  } catch (error) {
    console.error('Error fetching employees:', error);
    return NextResponse.json({ error: 'Failed to fetch employees' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, role, shift, status, phone, email } = body;

    if (!name || !role || !shift) {
      return NextResponse.json({ error: 'Name, role, and shift are required' }, { status: 400 });
    }

    await dbConnect();

    const employee = new Employee({ name, role, shift, status, phone, email });
    await employee.save();

    return NextResponse.json({ success: true, data: employee }, { status: 201 });
  } catch (error) {
    console.error('Error creating employee:', error);
    return NextResponse.json({ error: 'Failed to create employee' }, { status: 500 });
  }
}
