import { Router } from 'express';
import { Review } from '../models/Review';
import { Product } from '../models/Product';
import { User } from '../models/User';
import { protect, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/asyncHandler';

// mounted at /api/products/:id/reviews
const router = Router({ mergeParams: true });

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const reviews = await Review.find({ product: req.params.id }).sort({ createdAt: -1 });
    res.json(reviews);
  })
);

router.post(
  '/',
  protect,
  asyncHandler(async (req: AuthRequest, res) => {
    const rating = Number(req.body.rating);
    const comment = String(req.body.comment ?? '');

    if (!rating || rating < 1 || rating > 5) {
      res.status(400).json({ message: 'Rating must be between 1 and 5' });
      return;
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }

    const already = await Review.findOne({ product: product._id, user: req.user!.id });
    if (already) {
      res.status(400).json({ message: 'You already reviewed this product' });
      return;
    }

    const user = await User.findById(req.user!.id);
    if (!user) {
      res.status(401).json({ message: 'User not found' });
      return;
    }

    const review = await Review.create({
      product: product._id,
      user: user._id,
      name: user.name,
      rating,
      comment,
    });

    // Recalculate average rating
    const stats = await Review.aggregate([
      { $match: { product: product._id } },
      { $group: { _id: '$product', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);
    product.rating = Math.round(stats[0].avg * 10) / 10;
    product.numReviews = stats[0].count;
    await product.save();

    res.status(201).json(review);
  })
);

export default router;
