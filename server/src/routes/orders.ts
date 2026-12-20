import { Router } from 'express';
import { Cart } from '../models/Cart';
import { Order } from '../models/Order';
import { Product } from '../models/Product';
import { protect, adminOnly, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/asyncHandler';

const router = Router();
router.use(protect);

// POST /api/orders  { address: {...} }  -> builds the order from the user's cart
router.post(
  '/',
  asyncHandler(async (req: AuthRequest, res) => {
    const { address } = req.body;
    if (
      !address ||
      !address.fullName ||
      !address.address ||
      !address.city ||
      !address.postalCode ||
      !address.phone
    ) {
      res.status(400).json({ message: 'Complete shipping address required' });
      return;
    }

    const cart = await Cart.findOne({ user: req.user!.id });
    if (!cart || cart.items.length === 0) {
      res.status(400).json({ message: 'Cart is empty' });
      return;
    }

    const products = await Product.find({ _id: { $in: cart.items.map((i) => i.product) } });
    const byId = new Map<string, (typeof products)[number]>();
    products.forEach((p) => byId.set(p.id, p));

    const deducted: { id: string; qty: number }[] = [];
    const rollback = async () => {
      for (const d of deducted) {
        await Product.updateOne({ _id: d.id }, { $inc: { stock: d.qty } });
      }
    };

    const orderItems = [];
    let total = 0;

    for (const item of cart.items) {
      const product = byId.get(item.product.toString());
      if (!product) {
        await rollback();
        res.status(400).json({ message: 'A product in your cart is no longer available' });
        return;
      }

      // Atomic stock check + decrement (prevents overselling)
      const result = await Product.updateOne(
        { _id: product._id, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } }
      );
      if (result.modifiedCount === 0) {
        await rollback();
        res.status(400).json({ message: `Not enough stock for ${product.name}` });
        return;
      }
      deducted.push({ id: product.id, qty: item.quantity });

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        image: product.image,
      });
      total += product.price * item.quantity;
    }

    const order = await Order.create({
      user: req.user!.id,
      items: orderItems,
      address,
      total: Math.round(total * 100) / 100,
    });

    cart.items.splice(0, cart.items.length);
    await cart.save();

    res.status(201).json(order);
  })
);

router.get(
  '/my',
  asyncHandler(async (req: AuthRequest, res) => {
    res.json(await Order.find({ user: req.user!.id }).sort({ createdAt: -1 }));
  })
);

// Admin: all orders
router.get(
  '/',
  adminOnly,
  asyncHandler(async (_req, res) => {
    res.json(await Order.find().populate('user', 'name email').sort({ createdAt: -1 }));
  })
);

// Admin: update status
router.put(
  '/:id/status',
  adminOnly,
  asyncHandler(async (req, res) => {
    const { status } = req.body;
    if (!['placed', 'shipped', 'delivered'].includes(status)) {
      res.status(400).json({ message: 'Invalid status' });
      return;
    }
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }
    res.json(order);
  })
);

export default router;
