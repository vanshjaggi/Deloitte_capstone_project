const { sendEmail } = require('../services/emailService');

const sendMail = async (req, res) => {
    try {
        // Support legacy keys (email/message) and common keys (to/text/body)
        const to = req.body.email || req.body.to;
        const subject = req.body.subject;
        const content = req.body.message || req.body.text || req.body.body;

        if (!to || !subject || !content) {
            return res.status(400).json({
                success: false,
                message: "Missing required fields",
                required: ["to(or email)", "subject", "message(or text/body)"]
            });
        }

        await sendEmail(to, subject, content);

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