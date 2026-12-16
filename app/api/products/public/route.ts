import { NextResponse } from "next/server";
import { getPublicProducts, getRandomPublicProducts } from "@/lib/dashboard-data";

export async function GET() {
  try {
    const products = await getPublicProducts();
    const featuredProducts = await getRandomPublicProducts();
    return NextResponse.json({ products, featuredProducts });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to load products." },
      { status: 500 },
    );
  }
}
