const express = require('express');
const router = express.Router();
const refundController = require('../controllers/refundController');
const { auth, adminAuth } = require('../middleware/auth');

router.get('/list', auth, adminAuth, refundController.getRefundList);
router.put('/:id/review', auth, adminAuth, refundController.reviewRefund);

module.exports = router;