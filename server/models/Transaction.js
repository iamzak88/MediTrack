import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    drug_id: { type: mongoose.Schema.Types.ObjectId, ref: "Drug", required: true },
    transaction_type: {
      type: String,
      enum: ["inbound", "outbound"],
      required: true
    },
    quantity: { type: Number, required: true, min: 1 },
    supplier: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    timestamp: { type: Date, default: Date.now },
    qr_code: { type: String, required: true },
    performed_by: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
  },
  { timestamps: true }
);

export default mongoose.model("Transaction", transactionSchema);
