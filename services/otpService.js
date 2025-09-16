const twilio = require("twilio");
console.log(process.env.MONGO_URI,"helllo")
const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);

exports.generateOtp = () => Math.floor(1000 + Math.random() * 9000).toString();

exports.sendOtp = async (phone, otp) => {
  return client.messages.create({
    body: `Your OTP code is ${otp}`,
    from: process.env.TWILIO_PHONE,
    // to: `+91${phone}` 
    to:"+917355109562"
  });
};
