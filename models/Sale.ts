import { Schema, model, models } from "mongoose";

const SaleSchema = new Schema(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    productName: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    soldBy: { type: String, required: true, trim: true },
    customerName: { type: String, default: "", trim: true },
    notes: { type: String, default: "", trim: true },
  },
  {
    timestamps: true,
  },
);

export const Sale = models.Sale || model("Sale", SaleSchema);
