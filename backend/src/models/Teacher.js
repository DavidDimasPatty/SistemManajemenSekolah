const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema({
    name: { type: String, required: true },
    position: { type: String, required: true },
    baseSalary: { type: Number, required: true },
    allowance: { type: Number, default: 0 },
    bpjsDeduction: { type: Number, default: 0 },
    koperasiDeduction: { type: Number, default: 0 },
    status: { type: String, enum: ['aktif', 'nonaktif'], default: 'aktif' },
}, { timestamps: true });

const salaryRecordSchema = new mongoose.Schema({
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true },
    month: { type: Number, required: true },
    year: { type: Number, required: true },
    totalSalary: { type: Number, required: true },
    approvalStatus: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    paymentStatus: { type: String, enum: ['paid', 'unpaid'], default: 'unpaid' },
    paymentDate: { type: Date },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = {
    Teacher: mongoose.model('Teacher', teacherSchema),
    SalaryRecord: mongoose.model('SalaryRecord', salaryRecordSchema)
};
