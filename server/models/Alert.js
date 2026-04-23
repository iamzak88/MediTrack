import mongoose from "mongoose";

const alertSchema = new mongoose.Schema(
  {
    type: { type: String, required: true, trim: true },
    drug_id: { type: mongoose.Schema.Types.ObjectId, ref: "Drug" },
    message: { type: String, required: true, trim: true },
    severity: { type: String, enum: ["low", "medium", "high"], required: true },
    is_read: { type: Boolean, default: false }
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);

export default mongoose.model("Alert", alertSchema);
