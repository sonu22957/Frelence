import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Admin from "@/models/Admin";
import { requireAdmin } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const auth = requireAdmin(request);
    if (auth.error) {
      return auth.error;
    }

    await connectDB();

    const admin = await Admin.findById(auth.admin.adminId);

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized: Admin not found",
        },
        { status: 401 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get Current Admin Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to verify session",
      },
      { status: 500 }
    );
  }
}
