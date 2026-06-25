const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/authMiddleware');
const {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} = require('../controllers/cartController');

const router = express.Router();

// Every cart route requires authentication.
router.use(protect);

router.get('/', getCart);
router.post(
  '/',
  [
    body('productId').notEmpty().withMessage('productId is required'),
    body('quantity').optional().isInt({ min: 1 })
      .withMessage('Quantity must be at least 1'),
  ],
  validate,
  addToCart
);
router.put(
  '/:id',
  [body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1')],
  validate,
  updateCartItem
);
router.delete('/', clearCart); // empty whole cart
router.delete('/:id', removeCartItem); // remove single line

module.exports = router;
