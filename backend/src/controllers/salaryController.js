const { Teacher, SalaryRecord } = require('../models/Teacher');
const Transaction = require('../models/Transaction');

// @desc    Get all teachers
// @route   GET /api/salary/teachers
// @access  Private
const getTeachers = async (req, res) => {
    try {
        const teachers = await Teacher.find({});
        res.json(teachers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create teacher
// @route   POST /api/salary/teachers
// @access  Private
const createTeacher = async (req, res) => {
    try {
        const { name, position, baseSalary, allowance, bpjsDeduction, koperasiDeduction } = req.body;
        const teacher = await Teacher.create({ name, position, baseSalary, allowance, bpjsDeduction, koperasiDeduction });
        res.status(201).json(teacher);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update teacher
// @route   PUT /api/salary/teachers/:id
// @access  Private
const updateTeacher = async (req, res) => {
    try {
        const teacher = await Teacher.findById(req.params.id);
        if (teacher) {
            teacher.name = req.body.name || teacher.name;
            teacher.position = req.body.position || teacher.position;
            teacher.baseSalary = req.body.baseSalary || teacher.baseSalary;
            teacher.allowance = req.body.allowance || teacher.allowance;
            teacher.bpjsDeduction = req.body.bpjsDeduction || teacher.bpjsDeduction;
            teacher.koperasiDeduction = req.body.koperasiDeduction || teacher.koperasiDeduction;
            teacher.status = req.body.status || teacher.status;

            const updatedTeacher = await teacher.save();
            res.json(updatedTeacher);
        } else {
            res.status(404).json({ message: 'Teacher not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete teacher
// @route   DELETE /api/salary/teachers/:id
// @access  Private
const deleteTeacher = async (req, res) => {
    try {
        const teacher = await Teacher.findById(req.params.id);
        if (teacher) {
            await teacher.deleteOne();
            res.json({ message: 'Teacher removed' });
        } else {
            res.status(404).json({ message: 'Teacher not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Generate Salary Record for a month
// @route   POST /api/salary/records
// @access  Private
const generateSalaryRecords = async (req, res) => {
    try {
        const { month, year } = req.body;

        const teachers = await Teacher.find({ status: 'aktif' });
        const records = [];

        for (const teacher of teachers) {
            const existing = await SalaryRecord.findOne({ teacher: teacher._id, month, year });
            if (!existing) {
                const totalSalary = teacher.baseSalary + teacher.allowance - teacher.bpjsDeduction - teacher.koperasiDeduction;
                const record = await SalaryRecord.create({
                    teacher: teacher._id,
                    month,
                    year,
                    totalSalary,
                    approvalStatus: 'pending',
                    paymentStatus: 'unpaid'
                });
                records.push(record);
            }
        }

        res.status(201).json({ message: `${records.length} salary records generated`, records });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get salary records with filter
// @route   GET /api/salary/records
// @access  Private
const getSalaryRecords = async (req, res) => {
    try {
        const { month, year } = req.query;
        let query = {};
        if (month) query.month = month;
        if (year) query.year = year;

        const records = await SalaryRecord.find(query)
            .populate('teacher', 'name position baseSalary allowance bpjsDeduction koperasiDeduction')
            .populate('approvedBy', 'name');
            
        res.json(records);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Approve or reject salary
// @route   PUT /api/salary/records/:id/approve
// @access  Private
const approveSalary = async (req, res) => {
    try {
        const { status } = req.body; // 'approved' or 'rejected'
        const record = await SalaryRecord.findById(req.params.id).populate('teacher');

        if (record) {
            record.approvalStatus = status;
            if (status === 'approved') {
                record.approvedBy = req.user._id;
            } else {
                record.approvedBy = null;
            }
            
            await record.save();
            res.json(record);
        } else {
            res.status(404).json({ message: 'Salary record not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Pay salary (commits to transaction)
// @route   PUT /api/salary/records/:id/pay
// @access  Private
const paySalary = async (req, res) => {
    try {
        const record = await SalaryRecord.findById(req.params.id).populate('teacher');

        if (record && record.approvalStatus === 'approved' && record.paymentStatus === 'unpaid') {
            record.paymentStatus = 'paid';
            record.paymentDate = Date.now();
            await record.save();

            // Create pengeluaran transaction automatically
            await Transaction.create({
                type: 'pengeluaran',
                amount: record.totalSalary,
                category: 'Gaji Guru',
                description: `Pembayaran gaji ${record.teacher.name} untuk bulan ${record.month} tahun ${record.year}`,
                createdBy: req.user._id
            });

            res.json(record);
        } else {
            res.status(400).json({ message: 'Record cannot be paid. Check approval and payment status.' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getTeachers,
    createTeacher,
    generateSalaryRecords,
    getSalaryRecords,
    approveSalary,
    approveSalary,
    paySalary,
    updateTeacher,
    deleteTeacher
};
