import { Schema, model, Types } from 'mongoose';

interface IOrder {
  user: Types.ObjectId;
  items: {
    product: Types.ObjectId;
    name: string;
    price: number;
    quantity: number;
    image: string;
  }[];
  address: {
    fullName: string;
    address: string;
    city: string;
    postalCode: string;
    phone: string;
  };
  total: number;
  status: 'placed' | 'shipped' | 'delivered';
}

const orderSchema = new Schema<IOrder>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    items: [
      {
        product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
        name: String,
        price: Number,
        quantity: Number,
        image: String,
      },
    ],
    address: {
      fullName: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
      postalCode: { type: String, required: true },
      phone: { type: String, required: true },
    },
    total: { type: Number, required: true },
    status: { type: String, enum: ['placed', 'shipped', 'delivered'], default: 'placed' },
  },
  { timestamps: true }
);

export const Order = model<IOrder>('Order', orderSchema);
