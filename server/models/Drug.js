import mongoose from "mongoose";

const drugSchema = new mongoose.Schema(
  {
    drug_name: { type: String, required: true, trim: true },
    batch_number: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    supplier: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 0 },
    threshold: { type: Number, required: true, min: 0 },
    expiry_date: { type: Date, required: true },
    location: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 }
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);

export default mongoose.model("Drug", drugSchema);
