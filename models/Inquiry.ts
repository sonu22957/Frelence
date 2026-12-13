import mongoose, { Schema, Model } from "mongoose";

export interface IInquiry {
  name: string;
  email: string;
  phone: string;
  companyName?: string;
  projectType: string;
  description: string;
  technologies?: string[];
  budget?: string;
  deadline?: string;
  status: "New" | "Contacted" | "In Progress" | "Completed" | "Rejected";
}

const InquirySchema = new Schema<IInquiry>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    companyName: { type: String, default: "" },
    projectType: { type: String, required: true },
    description: { type: String, required: true },
    technologies: { type: [String], default: [] },
    budget: { type: String, default: "" },
    deadline: { type: String, default: "" },
    status: {
      type: String,
      enum: ["New", "Contacted", "In Progress", "Completed", "Rejected"],
      default: "New",
    },
  },
  { timestamps: true }
);

const Inquiry: Model<IInquiry> =
  mongoose.models.Inquiry ||
  mongoose.model<IInquiry>("Inquiry", InquirySchema);

export default Inquiry;