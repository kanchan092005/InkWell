const Cart = require('../models/Cart');
const Product = require('../models/Product');

const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user._id }).populate(
      'items.productId',
      'name price quantity'
    );

    if (!cart || cart.items.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'Your cart is empty.',
        cart: { items: [], totalPrice: 0 },
      });
    }

    const totalPrice = cart.items.reduce((sum, item) => {
      return sum + item.productId.price * item.quantity;
    }, 0);

    res.status(200).json({
      success: true,
      cart: {
        items: cart.items,
        totalPrice,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    if (!productId || !quantity) {
      return res.status(400).json({
        success: false,
        message: 'Please provide productId and quantity.',
      });
    }

    const qty = parseInt(quantity);
    if (isNaN(qty) || qty < 1) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be a positive number.',
      });
    }
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    if (product.quantity === 0) {
      return res.status(400).json({
        success: false,
        message: `${product.name} is out of stock.`,
      });
    }

    let cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      cart = new Cart({ userId: req.user._id, items: [] });
    }
    const existingItemIndex = cart.items.findIndex(
      (item) => item.productId.toString() === productId
    );
    const existingQty = existingItemIndex >= 0 ? cart.items[existingItemIndex].quantity : 0;
    const newTotalQty = existingQty + qty;

    if (newTotalQty > product.quantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.quantity} item(s) available for ${product.name}. You already have ${existingQty} in your cart.`,
      });
    }

    if (existingItemIndex >= 0) {
      cart.items[existingItemIndex].quantity = newTotalQty;
    } else {
      cart.items.push({ productId, quantity: qty });
    }

    await cart.save();

    res.status(200).json({
      success: true,
      message: `${product.name} added to cart!`,
      cart,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const updateCartItem = async (req, res) => {
  try {
    const { quantity } = req.body;
    const { productId } = req.params;

    const qty = parseInt(quantity);
    if (isNaN(qty) || qty < 1) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be at least 1. To remove item, use DELETE.',
      });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    if (qty > product.quantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.quantity} item(s) available for ${product.name}.`,
      });
    }

    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found.' });
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.productId.toString() === productId
    );
    if (itemIndex === -1) {
      return res.status(404).json({ success: false, message: 'Item not in cart.' });
    }

    cart.items[itemIndex].quantity = qty;
    await cart.save();

    res.status(200).json({ success: true, message: 'Cart updated.', cart });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;

    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found.' });
    }

    const originalLength = cart.items.length;
    cart.items = cart.items.filter(
      (item) => item.productId.toString() !== productId
    );

    if (cart.items.length === originalLength) {
      return res.status(404).json({ success: false, message: 'Item not found in cart.' });
    }

    await cart.save();

    res.status(200).json({ success: true, message: 'Item removed from cart.', cart });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getCart, addToCart, updateCartItem, removeFromCart };
