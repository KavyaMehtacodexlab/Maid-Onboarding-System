const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendMail = async (to, status) => {
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject: "Maid Registration Request Sent",
    text: `You maid registration request has been successfully sent for approval to admin.
             Current Status:${status}`,
  });
};

module.exports = { sendMail };
sendmail.js;
