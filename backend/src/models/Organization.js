const mongoose = require('mongoose');

const organizationSchema = new mongoose.Schema({
    name: { type: String, required: true },
    position: { type: String, required: true },
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', default: null },
    level: { type: Number, required: true }, // e.g., 1 for Kepala Sekolah, 2 for Wakil, etc.
    description: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Organization', organizationSchema);
