const mongoose = require('mongoose');

const ContactSchema = new mongoose.Schema({
    name: { type: String, trim: true },
    phone: { type: String, trim: true },
    email: { type: String, trim: true },
    message: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Contact', ContactSchema);
