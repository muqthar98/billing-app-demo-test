import { NextResponse } from 'next/server';
import { readData, writeData } from '@/lib/fileDb';
import { applyQuery } from '@/lib/queryEngine';
import { success } from '@/lib/response';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ collection: string }> } // ✅ FIX TYPE
) {
  const { collection } = await params; // ✅ unwrap params

  const data = await readData(collection);

  const { searchParams } = new URL(request.url);
  const result = applyQuery(data, searchParams);

  return NextResponse.json(success(result));
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ collection: string }> } // ✅ FIX TYPE
) {
  const { collection } = await params; // ✅ unwrap params

  const body = await request.json();
  const data = await readData(collection);

  const newItem = {
    id: Date.now().toString(),
    ...body
  };

  data.push(newItem);

  await writeData(collection, data);

  return NextResponse.json(success({ data: newItem }));
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ collection: string }> }
) {
  try {
    let updatedData;
    const { collection } = await params

    const body = await request.json()

    // Read existing data (optional merge)
    const existingData = await readData(collection)

    if (Array.isArray(existingData)) {
  updatedData = existingData.map((item: any) =>
    item.id === body.id ? { ...item, ...body } : item
  )
} else {
  updatedData = {
    ...(existingData as Record<string, any>),
    ...body,
  }
}

    // Write back to file
    await writeData(collection,updatedData);

    return NextResponse.json({
      success: true,
      data: updatedData,
      message: "Data updated successfully",
    })
  } catch (error) {
    console.error(error)

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update data",
      },
      { status: 500 }
    )
  }
}