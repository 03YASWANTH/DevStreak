import { JsonValue } from "@prisma/client/runtime/library";
import nodemailer, { Transporter } from "nodemailer";
import SMTPTransport from "nodemailer/lib/smtp-transport";

interface User {
  name: string | null;
  id: string;
  email: string;
  googleId: string | null;
  githubId: string | null;
  githubAcessToken: string | null;
  githubUsername: string | null;
  avatarUrl: string | null;
  onboarded: boolean;
  createdAt: Date;
  updatedAt: Date;
  streak: {
    id: string;
    updatedAt: Date;
    userId: string;
    currentScore: number;
    streakCount: number;
    bestDays: number;
    lastActive: Date;
  } | null;  // Add | null here
  dailyScores: {
    date: Date;
    id: string;
    createdAt: Date;
    updatedAt: Date;
    userId: string;
    score: number;
    breakdown: JsonValue;
  }[];
}

interface Streak {
  streakCount: number;
  bestDays: number;
  currentScore: number;
}

class EmailService {
  private transporter: Transporter;
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    } as SMTPTransport.Options);
  }

  async sendStreakReminder(user: User, streak: Streak) {
    const emailTemplate = this.generateReminderEmail(user, streak);

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: user.email,
      subject: `🔥 Don't Break Your ${streak.streakCount}-Day Streak, ${
        user.name || "Developer"
      }!`,
      html: emailTemplate,
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      console.log(`Email sent to ${user.email}: ${info.messageId}`);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error(`Failed to send email to ${user.email}:`, error);
      return { success: false, error: String(error) };
    }
  }

  generateReminderEmail(user: User, streak: Streak) {
    const userName = user.name || "Developer";
    const currentStreak = streak.streakCount || 0;
    const bestStreak = streak.bestDays || 0;
    const currentScore = streak.currentScore || 0;

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>DevStreak Reminder</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f6f8fa;">
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #f6f8fa;">
        <tr>
            <td style="padding: 40px 20px;">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    
                    <!-- Header -->
                    <tr>
                        <td style="padding: 40px 40px 30px; text-align: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 8px 8px 0 0;">
                            <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">
                                🔥 DevStreak
                            </h1>
                        </td>
                    </tr>
                    
                    <!-- Content -->
                    <tr>
                        <td style="padding: 40px;">
                            <h2 style="margin: 0 0 20px; color: #24292e; font-size: 24px; font-weight: 600;">
                                Hi ${userName},
                            </h2>
                            
                            <p style="margin: 0 0 20px; color: #586069; font-size: 16px; line-height: 1.6;">
                                We noticed you haven't made any GitHub contributions today. Your current streak is at risk!
                            </p>
                            
                            <!-- Stats Box -->
                            <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin: 30px 0; background-color: #f6f8fa; border-radius: 6px;">
                                <tr>
                                    <td style="padding: 25px;">
                                        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                                            <tr>
                                                <td style="padding: 10px; text-align: center;">
                                                    <div style="font-size: 32px; font-weight: 700; color: #667eea; margin-bottom: 5px;">
                                                        ${currentStreak}
                                                    </div>
                                                    <div style="font-size: 14px; color: #586069; text-transform: uppercase; letter-spacing: 0.5px;">
                                                        Current Streak
                                                    </div>
                                                </td>
                                                <td style="padding: 10px; text-align: center; border-left: 2px solid #e1e4e8;">
                                                    <div style="font-size: 32px; font-weight: 700; color: #28a745; margin-bottom: 5px;">
                                                        ${bestStreak}
                                                    </div>
                                                    <div style="font-size: 14px; color: #586069; text-transform: uppercase; letter-spacing: 0.5px;">
                                                        Best Streak
                                                    </div>
                                                </td>
                                                <td style="padding: 10px; text-align: center; border-left: 2px solid #e1e4e8;">
                                                    <div style="font-size: 32px; font-weight: 700; color: #f66a0a; margin-bottom: 5px;">
                                                        ${currentScore}
                                                    </div>
                                                    <div style="font-size: 14px; color: #586069; text-transform: uppercase; letter-spacing: 0.5px;">
                                                        Total Score
                                                    </div>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>
                            
                            <p style="margin: 0 0 20px; color: #586069; font-size: 16px; line-height: 1.6;">
                                Don't let your ${currentStreak}-day streak end! Even a small contribution counts:
                            </p>
                            
                            <ul style="margin: 0 0 25px; padding-left: 25px; color: #586069; font-size: 16px; line-height: 1.8;">
                                <li>Push a commit to any repository</li>
                                <li>Open or review a pull request</li>
                                <li>Create an issue or comment</li>
                                <li>Contribute to open source</li>
                            </ul>
                            
                            <!-- CTA Button -->
                            <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                                <tr>
                                    <td style="text-align: center; padding: 10px 0;">
                                        <a href="https://github.com/${
                                          user.githubUsername || ""
                                        }" 
                                           style="display: inline-block; padding: 14px 32px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">
                                            Go to GitHub
                                        </a>
                                    </td>
                                </tr>
                            </table>
                            
                            <p style="margin: 30px 0 0; color: #586069; font-size: 14px; line-height: 1.6;">
                                Keep coding, keep learning, keep building! 💪
                            </p>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style="padding: 30px 40px; background-color: #f6f8fa; border-radius: 0 0 8px 8px; border-top: 1px solid #e1e4e8;">
                            <p style="margin: 0 0 10px; color: #586069; font-size: 13px; text-align: center;">
                                This is an automated reminder from DevStreak
                            </p>
                            <p style="margin: 0; color: #959da5; font-size: 12px; text-align: center;">
                                © ${new Date().getFullYear()} DevStreak. All rights reserved.
                            </p>
                        </td>
                    </tr>
                    
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
    `;
  }
}

const emailService = new EmailService();
export default emailService;
