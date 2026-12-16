import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { createAdmin, getAdmins } from "@/lib/dashboard-data";

export async function GET() {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const admins = await getAdmins();
  return NextResponse.json({ admins });
}

export async function POST(request: Request) {
  try {
    const session = await getSession();

    if (!session || session.role !== "main_admin") {
      return NextResponse.json({ error: "Only the main admin can create admin accounts." }, { status: 403 });
    }

    const body = await request.json();
    const admin = await createAdmin({
      fullName: body.fullName,
      email: body.email,
      position: body.position,
      role: body.role,
      password: body.password,
      status: body.status,
      permissions: {
        products: Boolean(body.permissions?.products),
        sales: Boolean(body.permissions?.sales),
        analytics: Boolean(body.permissions?.analytics),
        admins: Boolean(body.permissions?.admins),
      },
    });

    return NextResponse.json({ admin });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to create admin account." },
      { status: 400 },
    );
  }
}
