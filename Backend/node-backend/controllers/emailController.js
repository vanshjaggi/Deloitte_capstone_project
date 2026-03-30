const { sendEmail } = require('../services/emailService');

const sendMail = async (req, res) => {
    try {
        const { email, subject, message } = req.body;

        await sendEmail(email, subject, message);

        res.status(200).json({
            success: true,
            message: "Email sent successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Email failed",
            error: error.message
        });
    }
};

module.exports = { sendMail };