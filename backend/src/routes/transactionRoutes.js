const express = require('express');
const router = express.Router();
const { 
    getTransactions, 
    createTransaction, 
    getFinanceSummary 
} = require('../controllers/transactionController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, authorize('admin', 'bendahara', 'kepala_sekolah'), getTransactions)
    .post(protect, authorize('admin', 'bendahara'), createTransaction);

router.route('/summary')
    .get(protect, authorize('admin', 'bendahara', 'kepala_sekolah'), getFinanceSummary);

module.exports = router;
