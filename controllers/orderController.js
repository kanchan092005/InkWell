const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Order = require('../models/Order');

const placeOrder = async (req, res) => {
  try {
    const userId = req.user._id;

    const cart = await Cart.findOne({ userId }).populate(
      'items.productId',
      'name price quantity'
    );

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Your cart is empty. Add items before placing an order.',
      });
    }

    for (const item of cart.items) {
      const product = item.productId;
      if (!product) {
        return res.status(400).json({
          success: false,
          message: 'One or more products in your cart no longer exist.',
        });
      }
      if (product.quantity < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for "${product.name}". Only ${product.quantity} left, but you requested ${item.quantity}.`,
        });
      }
    }

    const orderItems = [];
    const stockUpdateFailures = [];

    for (const item of cart.items) {
      const product = item.productId;

      const updated = await Product.findOneAndUpdate(
        {
          _id: product._id,
          quantity: { $gte: item.quantity }, 
        },
        {
          $inc: { quantity: -item.quantity }, 
        },
        { new: true }
      );

      if (!updated) {
        stockUpdateFailures.push(product.name);
      } else {
        orderItems.push({
          productId: product._id,
          name: product.name,
          price: product.price,
          quantity: item.quantity,
        });
      }
    }

    if (stockUpdateFailures.length > 0) {
      return res.status(409).json({
        success: false,
        message: `Sorry, the following item(s) ran out of stock while processing: ${stockUpdateFailures.join(', ')}. Please update your cart and try again.`,
      });
    }

    const totalPrice = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const order = await Order.create({
      userId,
      items: orderItems,
      totalPrice,
      status: 'SUCCESS',
    });

    cart.items = [];
    await cart.save();

    res.status(201).json({
      success: true,
      message: 'Order placed successfully! 🎉',
      order: {
        id: order._id,
        items: order.items,
        totalPrice: order.totalPrice,
        status: order.status,
        createdAt: order.createdAt,
      },
    });
  } catch (error) {
    console.error('Order placement error:', error);
    res.status(500).json({ success: false, message: 'Server error while placing order.' });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { placeOrder, getMyOrders };
