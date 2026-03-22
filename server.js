require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname)));

// Nodemailer Transporter Configuration
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER || 'thulasichowdary14@gmail.com', // Your email
        pass: process.env.EMAIL_PASS // Your App Password (NOT your login password)
    }
});

// API Endpoint for Contact Form
app.post('/api/contact', async (req, res) => {
    const { name, email, subject, message } = req.body;
    
    console.log(`--- New Contact Form Submission ---`);
    console.log(`From: ${name} <${email}>`);

    // Email options
    const mailOptions = {
        from: `"${name}" <${email}>`,
        to: 'thulasichowdary14@gmail.com',
        replyTo: email,
        subject: subject || `Portfolio Contact from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
        html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; border: 1px solid #eee; padding: 20px; border-radius: 10px;">
                <h2 style="color: #4f7cff; border-bottom: 1px solid #eee; padding-bottom: 10px;">New Portfolio Contact</h2>
                <p><strong>From:</strong> ${name} &lt;${email}&gt;</p>
                <p><strong>Subject:</strong> ${subject || 'N/A'}</p>
                <div style="background: #f9f9f9; padding: 15px; border-radius: 5px; margin-top: 15px;">
                    <p style="white-space: pre-wrap;">${message}</p>
                </div>
                <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
                <p style="font-size: 0.8rem; color: #777;">This message was sent from your portfolio contact form.</p>
            </div>
        `
    };

    try {
        if (!process.env.EMAIL_PASS) {
            console.warn('⚠️ EMAIL_PASS NOT SET in .env file.');
            throw new Error('Email password not configured on server.');
        }

        await transporter.sendMail(mailOptions);
        console.log('✅ Email sent successfully!');
        
        res.status(200).json({ 
            success: true, 
            message: 'Your message has been sent successfully! Thulasi will get back to you soon.' 
        });

    } catch (error) {
        console.error('❌ Error sending email:', error.message);
        console.error('❌ Error full details:', error);
        res.status(500).json({ 
            success: false, 
            message: `Server error: ${error.message}. Please verify your App Password and check Render logs.` 
        });
    }

});

// Serve the index.html for all other routes
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
    console.log('Ensure you have configured your credentials in a .env file.');
});

