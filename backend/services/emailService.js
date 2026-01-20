const nodemailer = require('nodemailer');

/*
====================================
 EMAIL CONFIGURATION
====================================
*/

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS   // MUST be App Password
  }
});

/*
====================================
 COMMON EMAIL FUNCTION
====================================
*/
const sendEmail = async (to, subject, html) => {
  try {
    await transporter.sendMail({
      from: `"Restaurant System" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html
    });

    console.log(`📧 Email sent to ${to}`);
  } catch (error) {
    console.error('❌ Email error:', error.message);
  }
};

/*
====================================
 PENDING BILL EMAIL
====================================
*/
const sendPendingBillAlert = async (to, tableNumber, amount) => {
  const html = `
    <h2>Pending Bill Alert</h2>
    <p><strong>Table Number:</strong> ${tableNumber}</p>
    <p><strong>Amount:</strong> ₹${amount}</p>
    <p>Please collect the payment.</p>
  `;

  await sendEmail(to, 'Pending Bill Alert', html);
};

/*
====================================
 OVERDUE ORDER EMAIL
====================================
*/
const sendOverdueOrderAlert = async (to, orderId) => {
  const html = `
    <h2>Overdue Order Alert</h2>
    <p>Order <strong>#${orderId}</strong> is overdue.</p>
    <p>Please take action immediately.</p>
  `;

  await sendEmail(to, 'Overdue Order Alert', html);
};

module.exports = {
  sendEmail,
  sendPendingBillAlert,
  sendOverdueOrderAlert
};
