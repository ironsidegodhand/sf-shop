import { NextResponse } from "next/server";
import { hashPassword, requireRecoveryCode } from "@/lib/auth";
import { ensureSeedData } from "@/lib/dashboard-data";
import { AdminUser } from "@/models/AdminUser";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const newPassword = String(body.newPassword ?? "");
    const recoveryCode = String(body.recoveryCode ?? "");

    if (!requireRecoveryCode(recoveryCode)) {
      return NextResponse.json({ error: "Invalid recovery code." }, { status: 401 });
    }

    await ensureSeedData();

    const admin = await AdminUser.findOne({ email, role: "main_admin" });

    if (!admin) {
      return NextResponse.json({ error: "Main admin account was not found." }, { status: 404 });
    }

    admin.passwordHash = hashPassword(newPassword);
    await admin.save();

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to reset password." },
      { status: 400 },
    );
  }
}
