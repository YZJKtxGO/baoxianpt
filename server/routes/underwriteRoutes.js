const express = require('express');
const router = express.Router();
const underwriteController = require('../controllers/underwriteController');
const { auth, underwriterAuth } = require('../middleware/auth');

router.get('/list', auth, underwriterAuth, underwriteController.getUnderwriteList);
router.put('/:id/review', auth, underwriterAuth, underwriteController.reviewUnderwrite);

module.exports = router;