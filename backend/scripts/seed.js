const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
dotenv.config();

const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Review = require('../models/Review');

const categories = [
  { name: 'Electronics', slug: 'electronics', description: 'Gadgets and audio gear' },
  { name: 'Fashion', slug: 'fashion', description: 'Apparel and accessories' },
  { name: 'Home & Living', slug: 'home-living', description: 'Decor and essentials' },
  { name: 'Sports', slug: 'sports', description: 'Fitness and outdoor gear' },
];

const products = [
  { name: 'Aurora Wireless Headphones', description: 'Over-ear Bluetooth headphones with active noise cancellation, 40-hour battery life and plush memory foam ear cushions.', price: 129.99, originalPrice: 179.99, image: '/images/headphones.svg', category: 'Electronics', brand: 'BlueWave Audio', stock: 34, rating: 4.6, featured: true },
  { name: 'Zephyr Smartwatch', description: 'Fitness tracking, heart-rate monitoring, GPS and message notifications in a sleek aluminum case.', price: 199, originalPrice: 249, image: '/images/smartwatch.svg', category: 'Electronics', brand: 'BlueWave Audio', stock: 18, rating: 4.4, featured: true },
  { name: 'Cascade Bluetooth Speaker', description: 'Portable waterproof speaker with 360-degree sound, deep bass and 24-hour playtime.', price: 79.99, originalPrice: 99.99, image: '/images/speaker.svg', category: 'Electronics', brand: 'BlueWave Audio', stock: 52, rating: 4.7 },
  { name: 'Haven Leather Sneakers', description: 'Handcrafted leather sneakers with cushioned insole and durable rubber outsole.', price: 139, originalPrice: 179, image: '/images/sneakers.svg', category: 'Fashion', brand: 'Strider', stock: 27, rating: 4.5 },
  { name: 'Nomad Canvas Backpack', description: 'Vintage-washed canvas backpack with laptop sleeve and weatherproof fabric.', price: 89, originalPrice: 120, image: '/images/backpack.svg', category: 'Fashion', brand: 'Strider', stock: 41, rating: 4.8, featured: true },
  { name: 'Atlas Sunglasses', description: 'Polarized UV400 sunglasses with acetate frame and scratch-resistant lens.', price: 119, originalPrice: 150, image: '/images/sunglasses.svg', category: 'Fashion', brand: 'Solstice', stock: 22, rating: 4.4 },
  { name: 'Lumen Desk Lamp', description: 'Dimmable LED desk lamp with warm-to-cool light modes and USB charging port.', price: 54.99, originalPrice: 74.99, image: '/images/lamp.svg', category: 'Home & Living', brand: 'Haven Home', stock: 63, rating: 4.3 },
  { name: 'Terra Ceramic Mug Set', description: 'Set of 4 hand-glazed ceramic mugs in ocean-inspired colors.', price: 34, originalPrice: 45, image: '/images/mugs.svg', category: 'Home & Living', brand: 'Haven Home', stock: 120, rating: 4.9 },
  { name: 'Breeze Yoga Mat', description: 'Non-slip 6mm yoga mat made from eco-friendly TPE.', price: 39, originalPrice: 55, image: '/images/yogamat.svg', category: 'Sports', brand: 'Summit', stock: 88, rating: 4.6, featured: true },
  { name: 'Pulse Fitness Band', description: 'Tracks steps, sleep and workouts with 14-day battery life.', price: 49.99, originalPrice: 69.99, image: '/images/fitnessband.svg', category: 'Sports', brand: 'Summit', stock: 75, rating: 4.2 },
];

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User.deleteMany({}), Category.deleteMany({}), Product.deleteMany({}), Review.deleteMany({})]);

  const admin = await User.create({
    name: 'Admin',
    email: 'admin@blueshell.com',
    password: await bcrypt.hash('Admin@1234', 10),
    role: 'admin',
  });

  const categoryDocs = await Category.insertMany(categories);

  const createdProducts = [];
  for (const p of products) {
    const cat = categoryDocs.find((c) => c.slug === p.category);
    const product = await Product.create({
      name: p.name,
      description: p.description,
      price: p.price,
      originalPrice: p.originalPrice,
      image: p.image,
      category: cat ? cat._id : undefined,
      brand: p.brand,
      stock: p.stock,
      rating: p.rating,
      featured: p.featured,
    });
    createdProducts.push(product);
  }

  const reviews = [
    { user: admin._id, product: createdProducts[0]._id, rating: 5, comment: 'Incredible sound quality and the noise cancellation is superb.' },
    { user: admin._id, product: createdProducts[2]._id, rating: 5, comment: 'Great value for a powerful speaker.' },
    { user: admin._id, product: createdProducts[3]._id, rating: 4, comment: 'Stylish and comfortable for all-day wear.' },
  ];
  await Review.insertMany(reviews);

  console.log('Seed completed');
  console.log('Admin credentials: admin@blueshell.com / Admin@1234');
  process.exit(0);
};

seed();
