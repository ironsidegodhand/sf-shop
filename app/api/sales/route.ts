import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { createSale, getSales } from "@/lib/dashboard-data";

export async function GET() {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const sales = await getSales();
  return NextResponse.json({ sales });
}

export async function POST(request: Request) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await request.json();
    const sale = await createSale({
      productId: body.productId,
      quantity: Number(body.quantity),
      soldBy: body.soldBy,
      customerName: body.customerName ?? "",
      notes: body.notes ?? "",
    });

    return NextResponse.json({ sale });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to record sale." },
      { status: 400 },
    );
  }
}
