const express = require('express');
const router = express.Router();
const { placeOrder, getMyOrders } = require('../controllers/orderController');
const { protect } = require('../middleware/auth');

// All order routes are protected
router.use(protect);

router.post('/', placeOrder);
router.get('/', getMyOrders);

module.exports = router;
