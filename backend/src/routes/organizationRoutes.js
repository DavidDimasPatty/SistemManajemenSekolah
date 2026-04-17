const express = require('express');
const router = express.Router();
const { 
    getOrganization, 
    addPosition, 
    updatePosition, 
    deletePosition 
} = require('../controllers/organizationController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getOrganization)
    .post(protect, authorize('admin', 'kepala_sekolah'), addPosition);

router.route('/:id')
    .put(protect, authorize('admin', 'kepala_sekolah'), updatePosition)
    .delete(protect, authorize('admin', 'kepala_sekolah'), deletePosition);

module.exports = router;
