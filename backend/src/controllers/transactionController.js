const Transaction = require('../models/Transaction');

// @desc    Get all transactions (Kas)
// @route   GET /api/finance
// @access  Private
const getTransactions = async (req, res) => {
    try {
        const { month, year, type } = req.query;
        let query = {};
        
        if (type) query.type = type;
        
        // If month and year are provided, filter by date range
        if (month && year) {
            const startDate = new Date(year, month - 1, 1);
            const endDate = new Date(year, month, 0); // Last day of month
            query.date = { $gte: startDate, $lte: endDate };
        }

        const transactions = await Transaction.find(query)
            .populate('createdBy', 'name')
            .sort({ date: -1 });

        res.json(transactions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create new transaction
// @route   POST /api/finance
// @access  Private
const createTransaction = async (req, res) => {
    try {
        const { type, amount, category, description, date } = req.body;

        const transaction = await Transaction.create({
            type,
            amount,
            category,
            description,
            date: date || Date.now(),
            createdBy: req.user._id,
            approvalStatus: 'approved' // Automatically approved for simpler flow, or pending if you want strict approval
        });

        res.status(201).json(transaction);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get finance summary
// @route   GET /api/finance/summary
// @access  Private
const getFinanceSummary = async (req, res) => {
    try {
        const transactions = await Transaction.find({ approvalStatus: 'approved' });
        
        const summary = transactions.reduce((acc, curr) => {
            if (curr.type === 'pemasukan') {
                acc.totalPemasukan += curr.amount;
                acc.saldo += curr.amount;
            } else if (curr.type === 'pengeluaran') {
                acc.totalPengeluaran += curr.amount;
                acc.saldo -= curr.amount;
            }
            return acc;
        }, { totalPemasukan: 0, totalPengeluaran: 0, saldo: 0 });

        res.json(summary);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getTransactions,
    createTransaction,
    getFinanceSummary
};
