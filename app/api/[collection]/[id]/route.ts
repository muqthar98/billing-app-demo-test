import { NextResponse } from 'next/server';
import { readData, writeData } from '@/lib/fileDb';
import { success, error } from '@/lib/response';

export async function GET(request: Request, { params }: { params: { collection: string; id: string } }) {
  const data = await readData(params.collection);
  const item = data.find((d: any) => d.id === params.id);

  if (!item) {
    return NextResponse.json(error('Not found'), { status: 404 });
  }

  return NextResponse.json(success({ data: item }));
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ collection: string; id: string }> } // 👈 change here
) {
  const { collection, id } = await params // 👈 unwrap params

  const body = await request.json()

  let data = await readData(collection)

  let updated = false

  data = data.map((item: any) => {
    if (item.id === id) {
      updated = true
      return { ...item, ...body }
    }
    return item
  })

  if (!updated) {
    return Response.json({ message: "Not found" }, { status: 404 })
  }

  await writeData(collection, data)

  return Response.json({ message: "Updated successfully" })
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ collection: string; id: string }> } // 👈 fix type
) {
  const { collection, id } = await params // 👈 unwrap here

  let data = await readData(collection)

  const filtered = data.filter((item: any) => item.id !== id)

  await writeData(collection, filtered)

  return NextResponse.json({ message: "Deleted successfully" })
}