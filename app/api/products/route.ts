import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { createProduct, getProducts } from "@/lib/dashboard-data";
import { uploadImageToCloudinary } from "@/lib/cloudinary";

export async function GET(request: Request) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query") ?? "";
  const products = await getProducts(query);

  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const formData = await request.formData();
    const imageFile = formData.get("image") as File | null;
    const upload =
      imageFile && imageFile.size > 0
        ? await uploadImageToCloudinary(imageFile)
        : { imageUrl: "", imageName: "" };

    const product = await createProduct({
      categoryId: String(formData.get("categoryId") ?? ""),
      name: String(formData.get("name") ?? ""),
      description: String(formData.get("description") ?? ""),
      shopRow: String(formData.get("shopRow") ?? ""),
      quantity: Number(formData.get("quantity") ?? 0),
      price: Number(formData.get("price") ?? 0),
      imageUrl: upload.imageUrl,
      imageName: upload.imageName,
    });

    return NextResponse.json({ product });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to create product." },
      { status: 400 },
    );
  }
}
