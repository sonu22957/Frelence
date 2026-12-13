import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Inquiry from "@/models/Inquiry";
import { requireAdmin } from "@/lib/auth";
import { sendInquiryNotification } from "@/lib/email";
import {
  INQUIRY_STATUSES,
  inquiryCreateSchema,
  parseAndValidate,
} from "@/lib/validations";

export async function POST(request: NextRequest) {
  try {
    const parsed = await parseAndValidate(request, inquiryCreateSchema);
    if (parsed.error) {
      return parsed.error;
    }

    await connectDB();

    const inquiry = await Inquiry.create(parsed.data);

    // Non-blocking notification if email env vars are configured
    void sendInquiryNotification(parsed.data);

    return NextResponse.json(
      {
        success: true,
        message: "Inquiry submitted successfully!",
        data: inquiry,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Inquiry Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong",
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const auth = requireAdmin(request);
    if (auth.error) {
      return auth.error;
    }

    const statusParam = request.nextUrl.searchParams.get("status");
    const filter: Record<string, unknown> = {};

    if (statusParam) {
      if (
        !INQUIRY_STATUSES.includes(
          statusParam as (typeof INQUIRY_STATUSES)[number]
        )
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid inquiry status filter",
          },
          { status: 400 }
        );
      }
      filter.status = statusParam;
    }

    await connectDB();

    const inquiries = await Inquiry.find(filter).sort({
      createdAt: -1,
    });

    return NextResponse.json(
      {
        success: true,
        total: inquiries.length,
        data: inquiries,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get Inquiries Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch inquiries",
      },
      { status: 500 }
    );
  }
}
