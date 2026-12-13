import { z } from "zod";

export const INQUIRY_STATUSES = [
  "New",
  "Contacted",
  "In Progress",
  "Completed",
  "Rejected",
] as const;

export const registerSchema = z.object({
  name: z
    .string({ error: "Name is required" })
    .trim()
    .min(1, "Name, email and password are required"),
  email: z
    .string({ error: "Email is required" })
    .trim()
    .toLowerCase()
    .email("Please provide a valid email address"),
  password: z
    .string({ error: "Password is required" })
    .min(8, "Password must be at least 8 characters")
    .refine(
      (val) => val.trim().length > 0,
      "Password cannot be blank spaces"
    ),
});

export const loginSchema = z.object({
  email: z
    .string({ error: "Email and password are required" })
    .trim()
    .toLowerCase()
    .email("Please provide a valid email address"),
  password: z
    .string({ error: "Email and password are required" })
    .min(1, "Email and password are required"),
});

export const inquiryCreateSchema = z.object({
  name: z
    .string({ error: "All required fields are mandatory" })
    .trim()
    .min(1, "Name is required"),
  email: z
    .string({ error: "All required fields are mandatory" })
    .trim()
    .toLowerCase()
    .email("Please provide a valid email address"),
  phone: z
    .string({ error: "All required fields are mandatory" })
    .trim()
    .min(1, "Phone number is required"),
  companyName: z.string().trim().optional().default(""),
  projectType: z
    .string({ error: "All required fields are mandatory" })
    .trim()
    .min(1, "Project type is required"),
  description: z
    .string({ error: "All required fields are mandatory" })
    .trim()
    .min(1, "Project description is required"),
  technologies: z.array(z.string().trim().min(1)).optional().default([]),
  budget: z.string().trim().optional().default(""),
  deadline: z.string().trim().optional().default(""),
});

export const inquiryStatusSchema = z.object({
  status: z.enum(INQUIRY_STATUSES, {
    error: "Invalid inquiry status",
  }),
});

const projectBaseFields = {
  title: z
    .string({ error: "Please fill all required fields" })
    .trim()
    .min(1, "Title is required"),
  slug: z
    .string({ error: "Please fill all required fields" })
    .trim()
    .toLowerCase()
    .min(1, "Slug is required")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug must contain only lowercase letters, numbers, and hyphens"
    ),
  description: z
    .string({ error: "Please fill all required fields" })
    .trim()
    .min(1, "Description is required"),
  category: z
    .string({ error: "Please fill all required fields" })
    .trim()
    .min(1, "Category is required"),
  technologies: z.array(z.string().trim().min(1)),
  image: z
    .string({ error: "Please fill all required fields" })
    .trim()
    .min(1, "Image is required"),
  liveUrl: z.string().trim(),
  githubUrl: z.string().trim(),
  featured: z.boolean(),
  published: z.boolean(),
};

export const projectCreateSchema = z.object({
  ...projectBaseFields,
  technologies: projectBaseFields.technologies.optional().default([]),
  liveUrl: projectBaseFields.liveUrl.optional().default(""),
  githubUrl: projectBaseFields.githubUrl.optional().default(""),
  featured: projectBaseFields.featured.optional().default(false),
  published: projectBaseFields.published.optional().default(false),
});

export const projectUpdateSchema = z
  .object(projectBaseFields)
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "No valid fields provided",
  });
