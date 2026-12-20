import { Router } from 'express';
import { Product } from '../models/Product';
import { protect, adminOnly } from '../middleware/auth';
import { asyncHandler } from '../middleware/asyncHandler';
import reviewRoutes from './reviews';

const router = Router();

router.use('/:id/reviews', reviewRoutes);

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/products?q=&category=&minPrice=&maxPrice=&sort=&page=&limit=
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const q = (req.query.q as string) || '';
    const category = (req.query.category as string) || '';
    const minPrice = Number(req.query.minPrice);
    const maxPrice = Number(req.query.maxPrice);
    const sort = (req.query.sort as string) || 'newest';
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 12));

    const filter: Record<string, unknown> = {};
    if (q) filter.name = { $regex: escapeRegex(q), $options: 'i' };
    if (category) filter.category = category;

    const price: Record<string, number> = {};
    if (!Number.isNaN(minPrice) && req.query.minPrice) price.$gte = minPrice;
    if (!Number.isNaN(maxPrice) && req.query.maxPrice) price.$lte = maxPrice;
    if (Object.keys(price).length) filter.price = price;

    const sortMap: Record<string, Record<string, 1 | -1>> = {
      newest: { createdAt: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      rating: { rating: -1 },
    };

    const total = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .sort(sortMap[sort] || sortMap.newest)
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({ products, page, pages: Math.ceil(total / limit), total });
  })
);

router.get(
  '/categories',
  asyncHandler(async (_req, res) => {
    res.json(await Product.distinct('category'));
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }
    res.json(product);
  })
);

router.post(
  '/',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { name, description, price, stock, category, image } = req.body;
    const product = await Product.create({ name, description, price, stock, category, image });
    res.status(201).json(product);
  })
);

router.put(
  '/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const { name, description, price, stock, category, image } = req.body;
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { name, description, price, stock, category, image },
      { new: true, runValidators: true }
    );
    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }
    res.json(product);
  })
);

router.delete(
  '/:id',
  protect,
  adminOnly,
  asyncHandler(async (req, res) => {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }
    res.json({ message: 'Product deleted' });
  })
);

export default router;
