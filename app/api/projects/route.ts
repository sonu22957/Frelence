import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Project from "@/models/Project";
import { requireAdmin } from "@/lib/auth";
import {
  isMongoDuplicateKeyError,
  parseAndValidate,
  projectCreateSchema,
} from "@/lib/validations";

export async function POST(request: NextRequest) {
  try {
    const auth = requireAdmin(request);
    if (auth.error) {
      return auth.error;
    }

    const parsed = await parseAndValidate(request, projectCreateSchema);
    if (parsed.error) {
      return parsed.error;
    }

    await connectDB();

    // Check duplicate slug
    const existingProject = await Project.findOne({ slug: parsed.data.slug });
    if (existingProject) {
      return NextResponse.json(
        {
          success: false,
          message: "Project slug already exists",
        },
        { status: 409 }
      );
    }

    const project = await Project.create(parsed.data);

    return NextResponse.json(
      {
        success: true,
        message: "Project created successfully!",
        data: project,
      },
      { status: 201 }
    );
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

    console.error("Create Project Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create project",
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const includeAll = searchParams.get("all") === "true";

    const filter: Record<string, unknown> = {};

    if (includeAll) {
      const auth = requireAdmin(request);
      if (auth.error) {
        return auth.error;
      }
    } else {
      filter.published = true;
    }

    const featuredParam = searchParams.get("featured");
    if (featuredParam === "true") {
      filter.featured = true;
    } else if (featuredParam === "false") {
      filter.featured = false;
    }

    const categoryParam = searchParams.get("category")?.trim();
    if (categoryParam) {
      filter.category = categoryParam;
    }

    await connectDB();

    const projects = await Project.find(filter).sort({ createdAt: -1 });

    return NextResponse.json(
      {
        success: true,
        total: projects.length,
        data: projects,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get Projects Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch projects",
      },
      { status: 500 }
    );
  }
}
