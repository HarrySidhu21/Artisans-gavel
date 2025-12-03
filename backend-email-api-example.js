/**
 * BACKEND API EXAMPLE - Email Notification Service
 * 
 * This file demonstrates how to implement the backend API for sending
 * email notifications when auctions go live.
 * 
 * PREREQUISITES:
 * 1. Install required packages:
 *    npm install express nodemailer dotenv
 * 
 * 2. Create a .env file with your email service credentials:
 *    EMAIL_HOST=smtp.gmail.com
 *    EMAIL_PORT=587
 *    EMAIL_USER=your-email@gmail.com
 *    EMAIL_PASSWORD=your-app-password
 *    EMAIL_FROM=noreply@artisansgavel.com
 * 
 * 3. For Gmail, you need to create an "App Password":
 *    - Go to Google Account settings
 *    - Security -> 2-Step Verification -> App passwords
 *    - Generate a new app password for "Mail"
 * 
 * ALTERNATIVE EMAIL SERVICES:
 * - SendGrid (sendgrid.com) - Popular, has free tier
 * - Mailgun (mailgun.com) - Good for transactional emails
 * - Amazon SES (aws.amazon.com/ses) - Cost-effective for high volume
 * - Resend (resend.com) - Modern, developer-friendly
 */

const express = require('express');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
app.use(express.json());

// In-memory storage (in production, use a database like MongoDB, PostgreSQL, etc.)
const notifications = [];

// Configure email transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

/**
 * API ENDPOINT: Register for auction notification
 * POST /api/notifications/register
 * 
 * Request Body:
 * {
 *   "auctionId": 1,
 *   "auctionTitle": "Starry Night",
 *   "auctionArtist": "Vincent Van Gogh",
 *   "email": "user@example.com",
 *   "startTime": "Starts tomorrow"
 * }
 */
app.post('/api/notifications/register', async (req, res) => {
  try {
    const { auctionId, auctionTitle, auctionArtist, email, startTime } = req.body;

    // Validate input
    if (!auctionId || !email || !auctionTitle) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email address'
      });
    }

    // Check if already registered
    const existingNotification = notifications.find(
      n => n.auctionId === auctionId && n.email === email
    );

    if (existingNotification) {
      return res.status(200).json({
        success: true,
        message: 'You are already registered for this auction notification',
        alreadyRegistered: true
      });
    }

    // Store notification request
    const notification = {
      id: notifications.length + 1,
      auctionId,
      auctionTitle,
      auctionArtist,
      email,
      startTime,
      registeredAt: new Date().toISOString(),
      notified: false
    };

    notifications.push(notification);

    // Send confirmation email
    await sendConfirmationEmail(email, auctionTitle, auctionArtist, startTime);

    res.status(201).json({
      success: true,
      message: `You will be notified at ${email} when the auction goes live`,
      notificationId: notification.id
    });

  } catch (error) {
    console.error('Error registering notification:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to register notification. Please try again.'
    });
  }
});

/**
 * API ENDPOINT: Send live auction notifications
 * POST /api/notifications/send-live
 * 
 * This endpoint would be called when an auction goes live
 * (either manually by admin or automatically by a scheduler)
 * 
 * Request Body:
 * {
 *   "auctionId": 1,
 *   "auctionUrl": "https://artisansgavel.com/bid/1"
 * }
 */
app.post('/api/notifications/send-live', async (req, res) => {
  try {
    const { auctionId, auctionUrl } = req.body;

    // Find all registered notifications for this auction
    const auctionNotifications = notifications.filter(
      n => n.auctionId === auctionId && !n.notified
    );

    if (auctionNotifications.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No pending notifications for this auction',
        sent: 0
      });
    }

    // Send notifications to all registered users
    const emailPromises = auctionNotifications.map(notification =>
      sendLiveNotificationEmail(
        notification.email,
        notification.auctionTitle,
        notification.auctionArtist,
        auctionUrl
      )
    );

    await Promise.all(emailPromises);

    // Mark notifications as sent
    auctionNotifications.forEach(n => n.notified = true);

    res.status(200).json({
      success: true,
      message: `Sent ${auctionNotifications.length} notifications`,
      sent: auctionNotifications.length
    });

  } catch (error) {
    console.error('Error sending notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send notifications'
    });
  }
});

/**
 * Send confirmation email when user registers for notification
 */
async function sendConfirmationEmail(email, auctionTitle, auctionArtist, startTime) {
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: email,
    subject: `Notification Confirmed: ${auctionTitle} by ${auctionArtist}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f7fafc; padding: 30px; border-radius: 0 0 8px 8px; }
          .artwork-info { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea; }
          .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; margin: 20px 0; }
          .footer { text-align: center; color: #718096; font-size: 12px; margin-top: 30px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✓ Notification Confirmed</h1>
          </div>
          <div class="content">
            <p>Thank you for your interest in our upcoming auction!</p>
            
            <div class="artwork-info">
              <h2 style="margin-top: 0;">${auctionTitle}</h2>
              <p><strong>Artist:</strong> ${auctionArtist}</p>
              <p><strong>Starts:</strong> ${startTime}</p>
            </div>

            <p>We'll send you an email notification as soon as this auction goes live, so you can place your bid at the perfect moment.</p>

            <p><strong>What happens next?</strong></p>
            <ul>
              <li>When the auction goes live, you'll receive an instant notification</li>
              <li>Click the link in that email to start bidding</li>
              <li>Don't miss your chance to own this incredible artwork!</li>
            </ul>

            <div class="footer">
              <p>Artisan's Gavel - Premium Art Auction Platform</p>
              <p>© 2025 Artisan's Gavel. All rights reserved.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `
  };

  return transporter.sendMail(mailOptions);
}

/**
 * Send notification when auction goes live
 */
async function sendLiveNotificationEmail(email, auctionTitle, auctionArtist, auctionUrl) {
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: email,
    subject: `🔴 LIVE NOW: ${auctionTitle} by ${auctionArtist}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #e53e3e 0%, #c53030 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .live-badge { display: inline-block; background: white; color: #e53e3e; padding: 8px 20px; border-radius: 20px; font-weight: bold; font-size: 18px; margin-top: 10px; }
          .content { background: #f7fafc; padding: 30px; border-radius: 0 0 8px 8px; }
          .artwork-info { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #e53e3e; }
          .button { display: inline-block; background: #e53e3e; color: white; padding: 15px 40px; text-decoration: none; border-radius: 8px; margin: 20px 0; font-weight: bold; font-size: 18px; }
          .urgent { background: #fff5f5; border: 2px solid #e53e3e; padding: 15px; border-radius: 8px; margin: 20px 0; }
          .footer { text-align: center; color: #718096; font-size: 12px; margin-top: 30px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔴 AUCTION IS LIVE!</h1>
            <div class="live-badge">● BIDDING NOW</div>
          </div>
          <div class="content">
            <p>The auction you requested notification for is now live!</p>
            
            <div class="artwork-info">
              <h2 style="margin-top: 0;">${auctionTitle}</h2>
              <p><strong>Artist:</strong> ${auctionArtist}</p>
              <p><strong>Status:</strong> <span style="color: #e53e3e; font-weight: bold;">LIVE NOW</span></p>
            </div>

            <div class="urgent">
              <p style="margin: 0; font-weight: bold; color: #c53030;">⏰ Don't wait! Click the button below to start bidding now.</p>
            </div>

            <div style="text-align: center;">
              <a href="${auctionUrl}" class="button">START BIDDING NOW →</a>
            </div>

            <p style="color: #718096; font-size: 14px; margin-top: 30px;">
              <strong>Note:</strong> Auctions can move quickly. Place your bid soon to secure your chance at this incredible artwork!
            </p>

            <div class="footer">
              <p>Artisan's Gavel - Premium Art Auction Platform</p>
              <p>© 2025 Artisan's Gavel. All rights reserved.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `
  };

  return transporter.sendMail(mailOptions);
}

// Start server
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Notification API server running on port ${PORT}`);
  console.log(`\nEndpoints:`);
  console.log(`  POST /api/notifications/register - Register for auction notification`);
  console.log(`  POST /api/notifications/send-live - Send live auction notifications`);
});

/**
 * TESTING THE API:
 * 
 * 1. Register for notification:
 * curl -X POST http://localhost:3001/api/notifications/register \
 *   -H "Content-Type: application/json" \
 *   -d '{
 *     "auctionId": 1,
 *     "auctionTitle": "Starry Night",
 *     "auctionArtist": "Vincent Van Gogh",
 *     "email": "user@example.com",
 *     "startTime": "Tomorrow at 2 PM"
 *   }'
 * 
 * 2. Send live notification:
 * curl -X POST http://localhost:3001/api/notifications/send-live \
 *   -H "Content-Type: application/json" \
 *   -d '{
 *     "auctionId": 1,
 *     "auctionUrl": "https://artisansgavel.com/bid/1"
 *   }'
 * 
 * FRONTEND INTEGRATION:
 * Update NotifyPage.jsx to call this API instead of the mock implementation:
 * 
 * const response = await fetch('http://localhost:3001/api/notifications/register', {
 *   method: 'POST',
 *   headers: {
 *     'Content-Type': 'application/json',
 *   },
 *   body: JSON.stringify(notificationData),
 * });
 * 
 * if (!response.ok) {
 *   throw new Error('Failed to register notification');
 * }
 * 
 * const data = await response.json();
 * // Handle success
 */
