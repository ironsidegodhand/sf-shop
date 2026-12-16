import { NextResponse } from "next/server";
import { setSessionCookie, verifyPassword } from "@/lib/auth";
import { ensureSeedData } from "@/lib/dashboard-data";
import { AdminUser } from "@/models/AdminUser";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    await ensureSeedData();

    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const admin = await AdminUser.findOne({ email });

    if (!admin || admin.status !== "active" || !verifyPassword(password, admin.passwordHash)) {
      return NextResponse.json({ error: "Invalid login credentials." }, { status: 401 });
    }

    await setSessionCookie({
      adminId: String(admin._id),
      role: admin.role,
      email: admin.email,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to sign in." },
      { status: 400 },
    );
  }
}
