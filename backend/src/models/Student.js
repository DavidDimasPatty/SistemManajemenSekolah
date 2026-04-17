const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
    name: { type: String, required: true },
    nis: { type: String, required: true, unique: true },
    class: { type: String, required: true },
    status: { type: String, enum: ['aktif', 'nonaktif'], default: 'aktif' },
    phone: { type: String },
    address: { type: String },
    parentName: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Student', studentSchema);
