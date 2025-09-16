const twilio = require("twilio");

const client = new twilio(
  process.env.TWILIO_SID,
  process.env.TWILIO_AUTH_TOKEN
);

const sendOtp = async (phone, otp) => {
  try {
    await client.messages.create({
      body: `Your verification code is ${otp}`,
      from: process.env.TWILIO_PHONE, // Twilio registered phone
    //   to: `+91${phone}`, 
      to:'+917355109562'
    });
    console.log("OTP sent successfully ✅");
  } catch (error) {
    console.error("Error sending OTP ❌", error.message);
  }
};

module.exports = sendOtp;
