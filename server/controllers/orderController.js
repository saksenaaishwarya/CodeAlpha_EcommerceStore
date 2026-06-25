const asyncHandler = require('../utils/asyncHandler');
const Order = require('../models/Order');
const Cart = require('../models/Cart');

/**
 * @route   POST /api/orders
 * @desc    Place an order from the user's current cart
 * @access  Private
 *
 * Note: we deliberately avoid multi-document transactions so the app
 * runs on a standalone MongoDB (transactions need a replica set).
 * Instead we validate stock up front, then decrement each product
 * with an atomic, guarded $inc that can't push stock below zero.
 */
const createOrder = asyncHandler(async (req, res) => {
  const { shippingAddress } = req.body;

  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  if (!cart || cart.items.length === 0) {
    res.status(400);
    throw new Error('Your cart is empty');
  }

  // 1) Validate every line has a live product with enough stock.
  const orderItems = [];
  let totalPrice = 0;
  for (const item of cart.items) {
    const product = item.product;
    if (!product) {
      res.status(400);
      throw new Error('A product in your cart no longer exists');
    }
    if (item.quantity > product.stock) {
      res.status(400);
      throw new Error(`Insufficient stock for "${product.name}"`);
    }
    orderItems.push({
      product: product._id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      quantity: item.quantity,
    });
    totalPrice += product.price * item.quantity;
  }

  // 2) Atomically decrement stock. The filter guards against another
  //    order draining stock between validation and write.
  const decremented = [];
  for (const item of cart.items) {
    const result = await item.product.constructor.updateOne(
      { _id: item.product._id, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } }
    );
    if (result.modifiedCount === 0) {
      // Roll back the stock we already took before failing.
      for (const done of decremented) {
        await done.product.constructor.updateOne(
          { _id: done.product._id },
          { $inc: { stock: done.quantity } }
        );
      }
      res.status(409);
      throw new Error(`"${item.product.name}" just went out of stock`);
    }
    decremented.push(item);
  }

  // 3) Create the order and empty the cart.
  const order = await Order.create({
    user: req.user._id,
    orderItems,
    shippingAddress,
    totalPrice: +totalPrice.toFixed(2),
    status: 'Pending',
  });

  cart.items = [];
  await cart.save();

  res.status(201).json({ success: true, message: 'Order placed', order });
});

/**
 * @route   GET /api/orders
 * @desc    Order history for the current user (newest first)
 * @access  Private
 */
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: orders.length, orders });
});

/**
 * @route   GET /api/orders/:id
 * @desc    Get a single order (must belong to the requesting user)
 * @access  Private
 */
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  // Ownership check — users can only read their own orders (admins can read any)
  if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to view this order');
  }
  res.status(200).json({ success: true, order });
});

module.exports = { createOrder, getMyOrders, getOrderById };
