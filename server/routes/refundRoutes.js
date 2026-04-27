const express = require('express');
const router = express.Router();
const refundController = require('../controllers/refundController');
const { auth, underwriterAuth } = require('../middleware/auth');

router.get('/list', auth, underwriterAuth, refundController.getRefundList);
router.put('/:id/review', auth, underwriterAuth, refundController.reviewRefund);

module.exports = router;