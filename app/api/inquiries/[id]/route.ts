import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Inquiry from "@/models/Inquiry";
import { requireAdmin } from "@/lib/auth";
import { inquiryStatusSchema, parseAndValidate } from "@/lib/validations";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const auth = requireAdmin(request);
    if (auth.error) {
      return auth.error;
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid Inquiry ID" },
        { status: 400 }
      );
    }

    const parsed = await parseAndValidate(request, inquiryStatusSchema);
    if (parsed.error) {
      return parsed.error;
    }

    await connectDB();

    const inquiry = await Inquiry.findByIdAndUpdate(
      id,
      { status: parsed.data.status },
      { new: true, runValidators: true }
    );

    if (!inquiry) {
      return NextResponse.json(
        { success: false, message: "Inquiry not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Inquiry status updated successfully!",
      data: inquiry,
    });
  } catch (error) {
    console.error("Update Inquiry Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update inquiry" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const auth = requireAdmin(request);
    if (auth.error) {
      return auth.error;
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid Inquiry ID",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const inquiry = await Inquiry.findByIdAndDelete(id);

    if (!inquiry) {
      return NextResponse.json(
        {
          success: false,
          message: "Inquiry not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Inquiry deleted successfully!",
      data: inquiry,
    });
  } catch (error) {
    console.error("Delete Inquiry Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete inquiry",
      },
      { status: 500 }
    );
  }
}
