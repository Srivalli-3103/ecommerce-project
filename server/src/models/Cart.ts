import { Schema, model, Types } from 'mongoose';

interface ICartItem {
  product: Types.ObjectId;
  quantity: number;
}

interface ICart {
  user: Types.ObjectId;
  items: ICartItem[];
}

const cartSchema = new Schema<ICart>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: [
      {
        product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
        quantity: { type: Number, required: true, min: 1 },
      },
    ],
  },
  { timestamps: true }
);

export const Cart = model<ICart>('Cart', cartSchema);
