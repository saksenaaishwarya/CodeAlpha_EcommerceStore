const mongoose = require('mongoose');

/**
 * A cart item references a product and stores the chosen quantity.
 * Price is intentionally NOT stored here — it is always read live from
 * the referenced product so the cart can never show a stale price.
 */
const cartItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1'],
      default: 1,
    },
  },
  { _id: true }
);

/**
 * One cart per user. Persisting the cart in MongoDB lets it survive
 * page refreshes and logins from different devices.
 */
const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    items: [cartItemSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Cart', cartSchema);
