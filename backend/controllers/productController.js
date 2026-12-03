const Product = require('../models/Product');
const Category = require('../models/Category');
const Review = require('../models/Review');
const asyncHandler = require('../utils/asyncHandler');
const { admin } = require('../middleware/auth');
const mongoose = require('mongoose');

const SORTS = {
  'price-asc': { price: 1 },
  'price-desc': { price: -1 },
  rating: { rating: -1 },
  newest: { createdAt: -1 },
};

const getProducts = asyncHandler(async (req, res) => {
  const { keyword, category, brand, sort, page, limit, featured } = req.query;
  const filter = {};
  if (keyword) {
    filter.$or = [
      { name: { $regex: keyword, $options: 'i' } },
      { description: { $regex: keyword, $options: 'i' } },
      { brand: { $regex: keyword, $options: 'i' } },
    ];
  }
  if (category) {
    let catId = category;
    if (!mongoose.Types.ObjectId.isValid(category)) {
      const cat = await Category.findOne({ slug: category });
      catId = cat ? cat._id : null;
    }
    if (catId) {
      filter.category = catId;
    }
  }
  if (brand) {
    filter.brand = brand;
  }
  if (featured === 'true') {
    filter.featured = true;
  }

  const sortOption = SORTS[sort] || { createdAt: -1 };
  const pageNumber = parseInt(page, 10) > 0 ? parseInt(page, 10) : 1;
  const pageSize = parseInt(limit, 10) > 0 ? parseInt(limit, 10) : 12;

  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .populate('category')
    .sort(sortOption)
    .skip((pageNumber - 1) * pageSize)
    .limit(pageSize);

  const totalPages = Math.ceil(total / pageSize);

  res.json({ success: true, count: products.length, total, page: pageNumber, totalPages, products });
});

const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category');
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }
  res.json({ success: true, product });
});

const createProduct = asyncHandler(async (req, res) => {
  const { name, description, price, originalPrice, brand, stock, category, rating, featured } = req.body;
  const product = await Product.create({
    name,
    description,
    price,
    originalPrice,
    brand,
    stock,
    category,
    rating,
    featured,
    image: (req.file ? req.file.filename : req.body.image) || '/images/placeholder.svg',
  });
  const populated = await Product.findById(product._id).populate('category');
  res.status(201).json({ success: true, product: populated });
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }
  const { name, description, price, originalPrice, brand, stock, category, rating, featured, image: imageField } = req.body;
  const image = req.file ? req.file.filename : imageField;
  product.name = name || product.name;
  product.description = description || product.description;
  product.price = price || product.price;
  product.originalPrice = originalPrice !== undefined ? originalPrice : product.originalPrice;
  product.brand = brand || product.brand;
  product.stock = stock !== undefined ? stock : product.stock;
  product.category = category || product.category;
  product.rating = rating || product.rating;
  product.featured = featured !== undefined ? featured : product.featured;
  if (image) product.image = image;
  await product.save({ timestamps: false });
  const updated = await Product.findById(product._id).populate('category');
  res.json({ success: true, product: updated });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }
  await product.deleteOne();
  res.json({ success: true, message: 'Product deleted successfully' });
});

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct };
