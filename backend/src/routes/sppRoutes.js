const express = require('express');
const router = express.Router();
const { 
    getSppPayments, 
    createSppPayment, 
    updateSppPayment, 
    getStudentSppHistory 
} = require('../controllers/sppController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getSppPayments)
    .post(protect, authorize('admin', 'bendahara'), createSppPayment);

router.route('/:id')
    .put(protect, authorize('admin', 'bendahara'), updateSppPayment);

router.route('/student/:studentId')
    .get(protect, getStudentSppHistory);

module.exports = router;
