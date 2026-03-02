// in this we have  the methods for generation of email for suer registration and forgot password and methods for sending the  email

// for mail generation
import { text } from "express";
import Mailgen from "mailgen";

// for sending the email
import nodemailer from "nodemailer";

// sending mail method:
const sendEmail = async (options) => {
  //addig theme and meta information about the email with the help of the mailgen
  const mailGenrator = new Mailgen({
    theme: "default",
    product: {
      name: "Task Manager",
      link: "https://taskmanagerlink.com",
    },
  });
  //  genarating the mail with all the properties (here in plain  text as the user might not support HTML)
  const emailTextual = mailGenrator.generatePlaintext(options.mailgenContent);
  //  generating the HTML mail
  const emailHtml = mailGenrator.generate(options.mailgenContent);
  //  creating the transpoter object that is ready to be send
  const transporter = nodemailer.createTransport({
    host: process.env.MAILTRAP_SMTP_HOST,
    port: process.env.MAILTRAP_SMTP_PORT,
    auth: {
      user: process.env.MAILTRAP_SMTP_USER,
      pass: process.env.MAILTRAP_SMTP_PASS,
    },
  });
  // information to where to send the email
  const email = {
    from: "mail.taskmanager@example.com",
    to: options.email,
    subject: options.subject,
    text: emailTextual,
    html: emailHtml,
  };
  // sending the email
  try {
    await transporter.sendMail(email);
  } catch (error) {
    console.error(
      "Email service failed silently,make sure you provided your MAILTRAP credentials in the .env file",
    );
    console.error("Error:", error);
  }
};
// user registration email content
const emailVerificationMailgenContent = function (username, verficationUrl) {
  return {
    body: {
      name: username,
      intro: "Welcome to our app we are very excited to have you on board.",
      action: {
        instructions:
          "to verify your email please click of the following button",
        button: {
          color: "#22BC66",
          text: "verify your email",
          link: verficationUrl,
        },
      },
      outro:
        "Need help or have some questions ? just reply to this email, we would be love to help",
    },
  };
};

// forgot password email content
const forgotPasswordMailgenContent = function (username, passwordResetUrl) {
  return {
    body: {
      name: username,
      intro: "We got a request to reset the password of your account.",
      action: {
        instructions:
          "To reset your password click on  button or link given bellow",
        button: {
          color: "#22BC66",
          text: "verify your email",
          link: passwordResetUrl,
        },
      },
      outro:
        "Need help have or some questions ? just reply to this email, we would be love to help",
    },
  };
};

export {
  emailVerificationMailgenContent,
  forgotPasswordMailgenContent,
  sendEmail,
};
