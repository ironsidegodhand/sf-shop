import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { createCategory, getCategories } from "@/lib/dashboard-data";

export async function GET() {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const categories = await getCategories();
  return NextResponse.json({ categories });
}

export async function POST(request: Request) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await request.json();
    const category = await createCategory({
      name: body.name,
      description: body.description ?? "",
      displayOrder: Number(body.displayOrder ?? 0),
    });

    return NextResponse.json({ category });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to create category." },
      { status: 400 },
    );
  }
}
