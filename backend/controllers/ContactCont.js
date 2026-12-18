const Contact = require("../models/Contact");

exports.createMessage = async (req, res) => {
    try {
        const { name, phone, email, message } = req.body;

        if (!name || !phone || !email || !message) {
            return res.status(400).json({ message: 'Please fill all the details' });
        }

        await Contact.create({ name, phone, email, message });

        res.status(201).json({ message: 'Message sent successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
