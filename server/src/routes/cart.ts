import { Router } from 'express';
import { Cart } from '../models/Cart';
import { Product } from '../models/Product';
import { protect, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/asyncHandler';

const router = Router();
router.use(protect);

const getCart = (userId: string) =>
  Cart.findOne({ user: userId }).populate('items.product');

router.get(
  '/',
  asyncHandler(async (req: AuthRequest, res) => {
    const cart = await getCart(req.user!.id);
    res.json(cart ?? { items: [] });
  })
);

// POST /api/cart/add  { productId, quantity }
router.post(
  '/add',
  asyncHandler(async (req: AuthRequest, res) => {
    const { productId } = req.body;
    const quantity = Math.max(1, Number(req.body.quantity) || 1);

    const product = await Product.findById(productId);
    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }
    if (product.stock < 1) {
      res.status(400).json({ message: 'Out of stock' });
      return;
    }

    let cart = await Cart.findOne({ user: req.user!.id });
    if (!cart) cart = new Cart({ user: req.user!.id, items: [] });

    const item = cart.items.find((i) => i.product.toString() === productId);
    if (item) {
      item.quantity = Math.min(item.quantity + quantity, product.stock);
    } else {
      cart.items.push({ product: product._id, quantity: Math.min(quantity, product.stock) });
    }
    await cart.save();

    res.json(await getCart(req.user!.id));
  })
);

// PUT /api/cart/:productId  { quantity }
router.put(
  '/:productId',
  asyncHandler(async (req: AuthRequest, res) => {
    const quantity = Number(req.body.quantity);
    const cart = await Cart.findOne({ user: req.user!.id });
    const item = cart?.items.find((i) => i.product.toString() === req.params.productId);
    if (!cart || !item) {
      res.status(404).json({ message: 'Item not in cart' });
      return;
    }

    const product = await Product.findById(req.params.productId);
    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }

    if (!quantity || quantity < 1) {
      res.status(400).json({ message: 'Quantity must be at least 1' });
      return;
    }
    item.quantity = Math.min(quantity, product.stock);
    await cart.save();

    res.json(await getCart(req.user!.id));
  })
);

router.delete(
  '/:productId',
  asyncHandler(async (req: AuthRequest, res) => {
    const cart = await Cart.findOne({ user: req.user!.id });
    if (cart) {
      cart.items = cart.items.filter((i) => i.product.toString() !== req.params.productId) as typeof cart.items;
      await cart.save();
    }
    res.json((await getCart(req.user!.id)) ?? { items: [] });
  })
);

router.delete(
  '/',
  asyncHandler(async (req: AuthRequest, res) => {
    await Cart.findOneAndUpdate({ user: req.user!.id }, { items: [] });
    res.json({ items: [] });
  })
);

export default router;
