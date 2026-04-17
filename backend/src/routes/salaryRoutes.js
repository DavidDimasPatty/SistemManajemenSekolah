const express = require('express');
const router = express.Router();
const { 
    getTeachers,
    createTeacher,
    generateSalaryRecords,
    getSalaryRecords,
    approveSalary,
    paySalary
} = require('../controllers/salaryController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/teachers')
    .get(protect, getTeachers)
    .post(protect, authorize('admin', 'kepala_sekolah'), createTeacher);

router.route('/records')
    .get(protect, getSalaryRecords)
    .post(protect, authorize('admin', 'bendahara'), generateSalaryRecords);

router.route('/records/:id/approve')
    .put(protect, authorize('admin', 'kepala_sekolah'), approveSalary);

router.route('/records/:id/pay')
    .put(protect, authorize('admin', 'bendahara'), paySalary);

module.exports = router;
