import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/db";
import Admin from "@/models/Admin";
import {
  isMongoDuplicateKeyError,
  parseAndValidate,
  registerSchema,
} from "@/lib/validations";

function secretsMatch(expected: string, actual: string): boolean {
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(actual, "utf8");
  if (a.length !== b.length) {
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

export async function POST(request: NextRequest) {
  try {
    // Check setup secret before connecting to DB
    const setupSecret = process.env.ADMIN_SETUP_SECRET?.trim();
    const requestSecret = request.headers.get("x-setup-secret")?.trim();

    if (
      !setupSecret ||
      !requestSecret ||
      !secretsMatch(setupSecret, requestSecret)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized access",
        },
        { status: 401 }
      );
    }

    const parsed = await parseAndValidate(request, registerSchema);
    if (parsed.error) {
      return parsed.error;
    }

    const { name, email, password } = parsed.data;

    await connectDB();

    // Allow only the first admin
    const adminCount = await Admin.countDocuments();
    if (adminCount > 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Admin account already exists",
        },
        { status: 403 }
      );
    }

    // Check existing email
    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return NextResponse.json(
        {
          success: false,
          message: "Admin email already exists",
        },
        { status: 409 }
      );
    }

    // Hash password and create first admin
    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = await Admin.create({
      name,
      email,
      password: hashedPassword,
      role: "admin",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Admin registered successfully!",
        data: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (isMongoDuplicateKeyError(error)) {
      return NextResponse.json(
        {
          success: false,
          message: "Admin email already exists",
        },
        { status: 409 }
      );
    }

    console.error("Admin Registration Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Admin registration failed",
      },
      { status: 500 }
    );
  }
}
