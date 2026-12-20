import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import { Product } from './models/Product';
import { User } from './models/User';

dotenv.config();

const img = (n: number) => `https://picsum.photos/seed/shop${n}/600/450`;

const products = [
  { name: 'Wireless Headphones', category: 'Electronics', price: 59.99, stock: 25, description: 'Over-ear Bluetooth headphones with 30-hour battery life.' },
  { name: 'Smart Watch', category: 'Electronics', price: 129.0, stock: 15, description: 'Fitness tracking, heart rate and sleep monitoring.' },
  { name: 'Bluetooth Speaker', category: 'Electronics', price: 39.5, stock: 40, description: 'Portable waterproof speaker with deep bass.' },
  { name: 'USB-C Charger 65W', category: 'Electronics', price: 24.99, stock: 60, description: 'Fast charger for laptops and phones.' },
  { name: 'Running Shoes', category: 'Fashion', price: 74.0, stock: 30, description: 'Lightweight breathable shoes for daily runs.' },
  { name: 'Denim Jacket', category: 'Fashion', price: 49.9, stock: 20, description: 'Classic fit denim jacket.' },
  { name: 'Cotton T-Shirt (Pack of 3)', category: 'Fashion', price: 19.99, stock: 100, description: 'Soft everyday t-shirts.' },
  { name: 'Backpack 30L', category: 'Fashion', price: 34.99, stock: 45, description: 'Water-resistant backpack with laptop sleeve.' },
  { name: 'Non-stick Frying Pan', category: 'Home', price: 22.5, stock: 35, description: '28 cm pan with heat-resistant handle.' },
  { name: 'Coffee Maker', category: 'Home', price: 64.0, stock: 12, description: 'Programmable 12-cup drip coffee maker.' },
  { name: 'LED Desk Lamp', category: 'Home', price: 18.75, stock: 50, description: 'Adjustable brightness and colour temperature.' },
  { name: 'Clean Code (Book)', category: 'Books', price: 29.99, stock: 28, description: 'A handbook of agile software craftsmanship.' },
  { name: 'JavaScript: The Good Parts', category: 'Books', price: 17.5, stock: 22, description: 'A classic guide to the best of JavaScript.' },
  { name: 'Yoga Mat', category: 'Sports', price: 21.0, stock: 55, description: 'Non-slip 6 mm mat with carry strap.' },
  { name: 'Dumbbell Set 20kg', category: 'Sports', price: 89.0, stock: 10, description: 'Adjustable dumbbells for home workouts.' },
  { name: 'Water Bottle 1L', category: 'Sports', price: 12.99, stock: 80, description: 'Insulated stainless steel bottle.' },
].map((p, i) => ({ ...p, image: img(i + 1) }));

async function seed() {
  await mongoose.connect(process.env.MONGO_URI as string);
  console.log('Connected');

  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log(`Inserted ${products.length} products`);

  const adminEmail = 'admin@example.com';
  const existing = await User.findOne({ email: adminEmail });
  if (!existing) {
    await User.create({
      name: 'Admin',
      email: adminEmail,
      password: await bcrypt.hash('admin123', 10),
      role: 'admin',
    });
    console.log('Admin created: admin@example.com / admin123');
  } else {
    console.log('Admin already exists');
  }

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
