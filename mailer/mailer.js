const nodemailer = require('nodemailer');

let transporterPromise = null;

async function getTransporter() {
  if (transporterPromise) return transporterPromise;

  transporterPromise = (async () => {
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      return nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS
        }
      });
    } else {
      // Genera credenciales SMTP de prueba automáticas con Ethereal Email
      const testAccount = await nodemailer.createTestAccount();
      console.log('====================================================');
      console.log('Cuenta Ethereal creada automáticamente para correos:');
      console.log('Usuario:', testAccount.user);
      console.log('====================================================');
      return nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass
        }
      });
    }
  })();

  return transporterPromise;
}

module.exports = {
  sendMail: async function (mailOptions) {
    const transporter = await getTransporter();
    const info = await transporter.sendMail(mailOptions);
    const previewUrl = nodemailer.getTestMessageUrl(info);
    console.log('----------------------------------------------------');
    console.log('Correo enviado a:', mailOptions.to);
    console.log('Asunto:', mailOptions.subject);
    if (previewUrl) {
      console.log('VISTA PREVIA DEL EMAIL (abrir en navegador):', previewUrl);
    }
    console.log('----------------------------------------------------');
    return { info, previewUrl };
  }
};
