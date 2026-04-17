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

        // Chart Data (Group by month)
        const monthlyData = {};
        const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
        
        // Initialize last 6 months
        for (let i = 5; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            const mName = months[d.getMonth()];
            monthlyData[mName] = { name: mName, income: 0, expense: 0 };
        }

        transactions.forEach(tx => {
            const txMonth = tx.date.getMonth() + 1;
            const txYear = tx.date.getFullYear();
            const mName = months[tx.date.getMonth()];

            if (tx.type === 'pemasukan') {
                totalPemasukan += tx.amount;
                if (txMonth === currentMonth && txYear === currentYear) {
                    pemasukanBulanIni += tx.amount;
                }
                if (monthlyData[mName]) monthlyData[mName].income += tx.amount;
            } else if (tx.type === 'pengeluaran') {
                totalPengeluaran += tx.amount;
                if (monthlyData[mName]) monthlyData[mName].expense += tx.amount;
            }
        });

        const saldo = totalPemasukan - totalPengeluaran;

        // Recent Activities (Latest 5 transactions)
        const recentActivities = await Transaction.find()
            .sort({ date: -1 })
            .limit(5)
            .select('description type amount date');

        res.json({
            saldo,
            pemasukanBulanIni,
            totalStudents,
            pendingSpp,
            chartData: Object.values(monthlyData),
            recentActivities
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getDashboardSummary
};
