import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Project from "@/models/Project";
import { requireAdmin } from "@/lib/auth";
import {
  isMongoDuplicateKeyError,
  parseAndValidate,
  projectUpdateSchema,
} from "@/lib/validations";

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
        {
          success: false,
          message: "Invalid Project ID",
        },
        { status: 400 }
      );
    }

    const parsed = await parseAndValidate(request, projectUpdateSchema);
    if (parsed.error) {
      return parsed.error;
    }

    const updateData = parsed.data;

    await connectDB();

    if (updateData.slug) {
      const existingProject = await Project.findOne({
        slug: updateData.slug,
        _id: { $ne: id },
      });

      if (existingProject) {
        return NextResponse.json(
          {
            success: false,
            message: "Project slug already exists",
          },
          { status: 409 }
        );
      }
    }

    const project = await Project.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!project) {
      return NextResponse.json(
        {
          success: false,
          message: "Project not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Project updated successfully!",
      data: project,
    });
  } catch (error) {
    if (isMongoDuplicateKeyError(error)) {
      return NextResponse.json(
        {
          success: false,
          message: "Project slug already exists",
        },
        { status: 409 }
      );
    }

    console.error("Update Project Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update project",
      },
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
          message: "Invalid Project ID",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const project = await Project.findByIdAndDelete(id);

    if (!project) {
      return NextResponse.json(
        {
          success: false,
          message: "Project not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Project deleted successfully!",
      data: project,
    });
  } catch (error) {
    console.error("Delete Project Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete project",
      },
      { status: 500 }
    );
  }
}
