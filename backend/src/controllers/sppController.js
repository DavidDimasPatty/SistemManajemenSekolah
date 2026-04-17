const SppPayment = require('../models/SppPayment');

// @desc    Get all SPP payments
// @route   GET /api/spp
// @access  Private
const getSppPayments = async (req, res) => {
    try {
        const { month, year } = req.query;
        let query = {};
        
        if (month) query.month = month;
        if (year) query.year = year;

        const payments = await SppPayment.find(query)
            .populate('student', 'name nis class status')
            .populate('receivedBy', 'name')
            .sort({ createdAt: -1 });
        
        res.json(payments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Record new SPP payment
// @route   POST /api/spp
// @access  Private
const createSppPayment = async (req, res) => {
    try {
        const { studentId, month, year, amount, status } = req.body;

        const paymentExists = await SppPayment.findOne({ student: studentId, month, year });
        if (paymentExists) {
            return res.status(400).json({ message: 'Payment for this month and year already exists' });
        }

        const payment = await SppPayment.create({
            student: studentId,
            month,
            year,
            amount,
            status: status || 'lunas',
            paymentDate: status === 'lunas' ? Date.now() : null,
            receivedBy: status === 'lunas' ? req.user._id : null
        });

        res.status(201).json(payment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update SPP payment status
// @route   PUT /api/spp/:id
// @access  Private
const updateSppPayment = async (req, res) => {
    try {
        const payment = await SppPayment.findById(req.params.id);

        if (payment) {
            payment.status = req.body.status || payment.status;
            payment.amount = req.body.amount || payment.amount;
            
            if (req.body.status === 'lunas' && payment.status !== 'lunas') {
                payment.paymentDate = Date.now();
                payment.receivedBy = req.user._id;
            }

            const updatedPayment = await payment.save();
            res.json(updatedPayment);
        } else {
            res.status(404).json({ message: 'Payment not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get SPP history for a student
// @route   GET /api/spp/student/:studentId
// @access  Private
const getStudentSppHistory = async (req, res) => {
    try {
        const payments = await SppPayment.find({ student: req.params.studentId })
            .populate('receivedBy', 'name')
            .sort({ year: -1, month: -1 });
            
        res.json(payments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getSppPayments,
    createSppPayment,
    updateSppPayment,
    getStudentSppHistory
};
