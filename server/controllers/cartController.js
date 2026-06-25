const asyncHandler = require('../utils/asyncHandler');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

/**
 * Load the user's cart with product details populated and compute a
 * client-friendly shape: each line carries live product data + line
 * subtotal, plus an overall total and item count.
 */
const buildCartResponse = async (userId) => {
  const cart = await Cart.findOne({ user: userId }).populate(
    'items.product',
    'name price imageUrl stock category'
  );

  if (!cart || cart.items.length === 0) {
    return { items: [], totalItems: 0, totalPrice: 0 };
  }

  // Drop any items whose product was deleted, to avoid null references.
  const validItems = cart.items.filter((i) => i.product);
  if (validItems.length !== cart.items.length) {
    cart.items = validItems;
    await cart.save();
  }

  const items = validItems.map((item) => ({
    id: item._id,
    product: item.product._id,
    name: item.product.name,
    price: item.product.price,
    imageUrl: item.product.imageUrl,
    category: item.product.category,
    stock: item.product.stock,
    quantity: item.quantity,
    subtotal: +(item.product.price * item.quantity).toFixed(2),
  }));

  const totalPrice = +items.reduce((sum, i) => sum + i.subtotal, 0).toFixed(2);
  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);

  return { items, totalItems, totalPrice };
};

/**
 * @route   GET /api/cart
 * @desc    Get the current user's cart
 * @access  Private
 */
const getCart = asyncHandler(async (req, res) => {
  const cart = await buildCartResponse(req.user._id);
  res.status(200).json({ success: true, cart });
});

/**
 * @route   POST /api/cart
 * @desc    Add a product to the cart (or increment its quantity)
 * @access  Private
 */
const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const qty = parseInt(quantity, 10);

  if (qty < 1) {
    res.status(400);
    throw new Error('Quantity must be at least 1');
  }

  const product = await Product.findById(productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });

  const existing = cart.items.find((i) => i.product.toString() === productId);
  const newQty = existing ? existing.quantity + qty : qty;

  if (newQty > product.stock) {
    res.status(400);
    throw new Error(`Only ${product.stock} unit(s) in stock`);
  }

  if (existing) existing.quantity = newQty;
  else cart.items.push({ product: productId, quantity: qty });

  await cart.save();
  const updated = await buildCartResponse(req.user._id);
  res.status(200).json({ success: true, message: 'Added to cart', cart: updated });
});

/**
 * @route   PUT /api/cart/:id
 * @desc    Set the quantity of a cart line (:id = product id)
 * @access  Private
 */
const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const qty = parseInt(quantity, 10);

  if (qty < 1) {
    res.status(400);
    throw new Error('Quantity must be at least 1');
  }

  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  if (qty > product.stock) {
    res.status(400);
    throw new Error(`Only ${product.stock} unit(s) in stock`);
  }

  const cart = await Cart.findOne({ user: req.user._id });
  const item = cart && cart.items.find((i) => i.product.toString() === req.params.id);
  if (!item) {
    res.status(404);
    throw new Error('Item not in cart');
  }

  item.quantity = qty;
  await cart.save();
  const updated = await buildCartResponse(req.user._id);
  res.status(200).json({ success: true, message: 'Cart updated', cart: updated });
});

/**
 * @route   DELETE /api/cart/:id
 * @desc    Remove a single line (:id = product id)
 * @access  Private
 */
const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) {
    cart.items = cart.items.filter((i) => i.product.toString() !== req.params.id);
    await cart.save();
  }
  const updated = await buildCartResponse(req.user._id);
  res.status(200).json({ success: true, message: 'Item removed', cart: updated });
});

/**
 * @route   DELETE /api/cart
 * @desc    Empty the entire cart
 * @access  Private
 */
const clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
  res.status(200).json({
    success: true,
    message: 'Cart emptied',
    cart: { items: [], totalItems: 0, totalPrice: 0 },
  });
});

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  buildCartResponse,
};
