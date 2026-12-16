import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { deleteAdmin, updateAdmin } from "@/lib/dashboard-data";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSession();

    if (!session || session.role !== "main_admin") {
      return NextResponse.json({ error: "Only the main admin can update admin credentials." }, { status: 403 });
    }

    const body = await request.json();
    const { id } = await context.params;

    const admin = await updateAdmin(id, {
      fullName: body.fullName,
      email: body.email,
      position: body.position,
      role: body.role,
      status: body.status,
      permissions: {
        products: Boolean(body.permissions?.products),
        sales: Boolean(body.permissions?.sales),
        analytics: Boolean(body.permissions?.analytics),
        admins: Boolean(body.permissions?.admins),
      },
      password: body.password ?? "",
    });

    return NextResponse.json({ admin });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to update admin account." },
      { status: 400 },
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSession();

    if (!session || session.role !== "main_admin") {
      return NextResponse.json({ error: "Only the main admin can delete admin accounts." }, { status: 403 });
    }

    const { id } = await context.params;

    if (id === session.adminId) {
      return NextResponse.json({ error: "You cannot delete your own main admin account." }, { status: 400 });
    }

    const result = await deleteAdmin(id);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to delete admin account." },
      { status: 400 },
    );
  }
}
