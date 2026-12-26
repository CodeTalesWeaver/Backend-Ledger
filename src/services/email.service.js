const nodemailer = require('nodemailer');


const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    type: 'OAuth2',
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

// Verify the connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('Error connecting to email server:', error);
  } else {
    console.log('Email server is ready to send messages');
  }
});


// Function to send email
const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"Backend Ledger" <${process.env.EMAIL_USER}>`, // sender address
      to, // list of receivers
      subject, // Subject line
      text, // plain text body
      html, // html body
    });

    console.log('Message sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

//create a function
async function sendRegistrationEmail(userEmail, name) {
    const subject='Welcome to Backend-ledger!';
    const text=`Hello ${name},\n\nThank you for registering with us. We're happy to have you on board.

\n\nYour account has been successfully created. You can now get started and explore Backend-ledger.

\n\n If you have any questions, feel free to reach out to us.

\n\n Best regards,
\n Team Backend-ledger`;

const html=`
    <h2>Welcome to Backend-ledger!</h2>

    <p>Hello ${name},</p>

    <p>
        Thank you for registering with us!
        Your account has been successfully created.
    </p>

    <p>
        We're happy to have you on board.
        Enjoy exploring Backend-ledger!
    </p>

    <p>
        Best Regards,<br>
        Team Backend-ledger
    </p>
`
    await sendEmail(userEmail, subject, text, html);
}

//after completing transaction we gonna send email

async function sendTransactionEmail(userEmail,name, amount, toAccount) {
  const subject= 'Transaction Successfull';
  const text=`Hello ${name}, \n\n Your trnasaction of ${amount} to account ${toAccount} was successful.\n\n Best regards,\nThe Backend Ledger Team`;
  const html=`<p>Hello ${name},</p> <p>Your transaction of ${amount} to account ${toAccount} was successful.</p><p>Best regards,<br>The Backend Ledger Team</p>`

  await sendEmail(userEmail, subject, text, html);
}

//if Transaction is failed 
async function sendTransactionFailureEmail(userEmail,name, amount, toAccount) {
  const subject= 'Transaction Failed';
  const text=`Hello ${name}, \n\nWe regret to inform you that ypur transaction of $${amount} to account ${toAccount}`;
  const html=`<p>Hello ${name},</p> <p>We regret to inform you that ypur transaction of ${amount} to account ${toAccount} was Failed.</p><p>Best regards,<br>The Backend Ledger Team</p>`

  await sendEmail(userEmail, subject, text, html);
}


module.exports ={ transporter, sendRegistrationEmail
  ,sendTransactionEmail, sendTransactionFailureEmail
};