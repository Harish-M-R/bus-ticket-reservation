const twilio = require('twilio');

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhone = process.env.TWILIO_PHONE_NUMBER;

let client;

if (accountSid && authToken) {
  client = twilio(accountSid, authToken);
}

const sendOTP = async (mobile, otp) => {
  try {
    if (!client) {
      throw new Error('Twilio not configured. Please add credentials to .env file');
    }

    const message = await client.messages.create({
      body: 'Your Bus Reservation OTP is: ' + otp + '. Valid for 10 minutes. Do not share with anyone.',
      from: twilioPhone,
      to: '+91' + mobile
    });

    console.log('✅ Twilio SMS sent successfully!');
    console.log('Message SID:', message.sid);
    console.log('Status:', message.status);
    
    return { 
      success: true, 
      sid: message.sid,
      message: 'OTP sent successfully'
    };
  } catch (error) {
    console.error('❌ Twilio SMS Error:', error.message);
    console.error('Error Code:', error.code);
    console.error('Error Details:', error.moreInfo);
    throw error;
  }
};

module.exports = { sendOTP };
