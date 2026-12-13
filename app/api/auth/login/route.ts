import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/db";
import Admin from "@/models/Admin";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_COOKIE_OPTIONS,
  generateToken,
} from "@/lib/auth";
import { loginSchema, parseAndValidate } from "@/lib/validations";

export async function POST(request: NextRequest) {
  try {
    const parsed = await parseAndValidate(request, loginSchema);
    if (parsed.error) {
      return parsed.error;
    }

    const { email, password } = parsed.data;

    await connectDB();

    // password has select: false on AdminSchema, so explicitly select it
    const admin = await Admin.findOne({ email }).select("+password");

    if (!admin || !admin.password) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or password",
        },
        { status: 401 }
      );
    }

    const isPasswordValid = await bcrypt.compare(password, admin.password);

    if (!isPasswordValid) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or password",
        },
        { status: 401 }
      );
    }

    const token = generateToken(admin._id.toString());

    const response = NextResponse.json(
      {
        success: true,
        message: "Login successful",
        data: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
        },
      },
      { status: 200 }
    );

    response.cookies.set(ADMIN_COOKIE_NAME, token, ADMIN_COOKIE_OPTIONS);

    return response;
  } catch (error) {
    console.error("Admin Login Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Login failed",
      },
      { status: 500 }
    );
  }
}
