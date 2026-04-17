const Student = require('../models/Student');
const Transaction = require('../models/Transaction');
const SppPayment = require('../models/SppPayment');

// @desc    Get dashboard summary
// @route   GET /api/dashboard/summary
// @access  Private
const getDashboardSummary = async (req, res) => {
    try {
        const totalStudents = await Student.countDocuments({ status: 'aktif' });
        
        // Count unpaid SPP for current month
        const currentMonth = new Date().getMonth() + 1;
        const currentYear = new Date().getFullYear();
        const pendingSpp = await SppPayment.countDocuments({ 
            month: currentMonth, 
            year: currentYear, 
            status: 'belum' 
        });

        const transactions = await Transaction.find({ approvalStatus: 'approved' });
        
        let totalPemasukan = 0;
        let totalPengeluaran = 0;
        let pemasukanBulanIni = 0;

        transactions.forEach(tx => {
            if (tx.type === 'pemasukan') {
                totalPemasukan += tx.amount;
                // Check if transaction is this month
                if (tx.date.getMonth() + 1 === currentMonth && tx.date.getFullYear() === currentYear) {
                    pemasukanBulanIni += tx.amount;
                }
            } else if (tx.type === 'pengeluaran') {
                totalPengeluaran += tx.amount;
            }
        });

        const saldo = totalPemasukan - totalPengeluaran;

        res.json({
            saldo,
            pemasukanBulanIni,
            totalStudents,
            pendingSpp
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getDashboardSummary
};
