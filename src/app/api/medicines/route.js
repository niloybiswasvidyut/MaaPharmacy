import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), 'arogga_medicines.json');
    const fileContents = await fs.readFile(filePath, 'utf8');
    const medicines = JSON.parse(fileContents);
    return NextResponse.json(medicines);
  } catch (error) {
    console.error('Error reading medicines file:', error);
    return NextResponse.json({ error: 'Failed to fetch medicines data' }, { status: 500 });
  }
}
