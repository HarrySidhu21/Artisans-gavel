# Auction Notification System

## Overview
The notification system allows users to register their email addresses to receive notifications when upcoming art auctions go live.

## Features
- ✅ Dedicated notification page with beautiful UI
- ✅ Email validation
- ✅ Auction preview with details
- ✅ User-friendly form
- ✅ Success/error messages
- ✅ Automatic redirect after successful registration
- ✅ Responsive design for mobile and desktop

## User Flow

1. **Browse Gallery**: User views artworks in the gallery
2. **Select Upcoming Auction**: Click on an upcoming auction to view details
3. **Click "Get Notified"**: Button appears for upcoming auctions
4. **Notification Page Opens**: Redirects to `/notify/:id` route
5. **Enter Email**: User enters their email address
6. **Submit**: Click "Notify Me When Live" button
7. **Confirmation**: Success message appears
8. **Email Sent**: User receives confirmation email (when backend is connected)
9. **Live Notification**: When auction goes live, user receives notification email

## Files Created/Modified

### New Files:
1. **`src/components/NotifyPage.jsx`** - Main notification page component
2. **`src/components/NotifyPage.css`** - Styling for notification page
3. **`backend-email-api-example.js`** - Backend API example for email notifications

### Modified Files:
1. **`src/App.jsx`** - Added NotifyPage import and route
2. **`src/components/Gallery.jsx`** - Updated "Get Notified" button to navigate to NotifyPage

## Current Implementation

### Frontend (Current - Working)
The notification page is fully functional on the frontend with:
- Form validation
- Error handling
- Mock email registration
- Success messages
- Console logging of notification data

### Backend (Example Provided)
A complete backend API example is provided in `backend-email-api-example.js` showing:
- Email sending using Nodemailer
- Two email templates (confirmation + live notification)
- API endpoints for registration and sending live notifications
- Data validation
- Error handling

## Setting Up Email Notifications (Backend)

### Prerequisites
```bash
npm install express nodemailer dotenv
```

### Environment Variables
Create a `.env` file:
```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@artisansgavel.com
PORT=3001
```

### Gmail Setup
1. Go to Google Account Settings
2. Security → 2-Step Verification → App Passwords
3. Generate new app password for "Mail"
4. Use this password in `.env` file

### Alternative Email Services
- **SendGrid** (sendgrid.com) - Popular, has free tier
- **Mailgun** (mailgun.com) - Good for transactional emails
- **Amazon SES** (aws.amazon.com/ses) - Cost-effective
- **Resend** (resend.com) - Modern, developer-friendly

### Running the Backend
```bash
node backend-email-api-example.js
```

## API Endpoints

### 1. Register for Notification
```
POST /api/notifications/register
```

**Request Body:**
```json
{
  "auctionId": 1,
  "auctionTitle": "Starry Night",
  "auctionArtist": "Vincent Van Gogh",
  "email": "user@example.com",
  "startTime": "Tomorrow at 2 PM"
}
```

**Response:**
```json
{
  "success": true,
  "message": "You will be notified at user@example.com when the auction goes live",
  "notificationId": 1
}
```

### 2. Send Live Notifications
```
POST /api/notifications/send-live
```

**Request Body:**
```json
{
  "auctionId": 1,
  "auctionUrl": "http://localhost:5173/bid/1"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Sent 5 notifications",
  "sent": 5
}
```

## Testing

### Test Registration (with curl)
```bash
curl -X POST http://localhost:3001/api/notifications/register \
  -H "Content-Type: application/json" \
  -d '{
    "auctionId": 1,
    "auctionTitle": "Starry Night",
    "auctionArtist": "Vincent Van Gogh",
    "email": "test@example.com",
    "startTime": "Tomorrow at 2 PM"
  }'
```

### Test Live Notification
```bash
curl -X POST http://localhost:3001/api/notifications/send-live \
  -H "Content-Type: application/json" \
  -d '{
    "auctionId": 1,
    "auctionUrl": "http://localhost:5173/bid/1"
  }'
```

## Connecting Frontend to Backend

In `NotifyPage.jsx`, replace the mock implementation with:

```javascript
const response = await fetch('http://localhost:3001/api/notifications/register', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(notificationData),
});

if (!response.ok) {
  throw new Error('Failed to register notification');
}

const data = await response.json();
```

## Production Considerations

### Security
- [ ] Add CORS configuration
- [ ] Implement rate limiting
- [ ] Add authentication/authorization
- [ ] Validate and sanitize all inputs
- [ ] Use HTTPS only

### Database
- [ ] Replace in-memory storage with database (MongoDB, PostgreSQL)
- [ ] Add indexes on auctionId and email
- [ ] Implement data retention policies

### Email Service
- [ ] Use professional email service (SendGrid, etc.)
- [ ] Implement email queue for high volume
- [ ] Add email templates
- [ ] Track email delivery status
- [ ] Handle bounces and unsubscribes

### Monitoring
- [ ] Add logging (Winston, etc.)
- [ ] Monitor email delivery rates
- [ ] Track notification success/failure
- [ ] Set up error alerting

### Scheduler
- [ ] Implement automated auction status checking
- [ ] Auto-send notifications when auctions go live
- [ ] Use cron jobs or task scheduler

## Email Templates

### Confirmation Email
Sent immediately when user registers for notification.
- Confirms registration
- Shows auction details
- Explains what happens next

### Live Notification Email
Sent when auction goes live.
- Urgent call-to-action
- Direct link to bidding page
- Auction details
- Time-sensitive messaging

## Future Enhancements

1. **SMS Notifications**: Add text message alerts
2. **Push Notifications**: Browser push notifications
3. **Reminder System**: Send reminder 1 hour before auction
4. **Preference Center**: Let users manage notification preferences
5. **Notification History**: Show users their notification history
6. **Multiple Auctions**: Allow bulk registration for multiple auctions
7. **Social Sharing**: Share upcoming auctions on social media
8. **Calendar Integration**: Add auction to user's calendar

## Troubleshooting

### Email Not Sending
1. Check email credentials in `.env`
2. Verify email service is running
3. Check spam folder
4. Review console logs for errors

### Form Not Submitting
1. Check browser console for errors
2. Verify backend is running
3. Check CORS configuration
4. Verify API endpoint URL

### 404 Errors
1. Ensure backend server is running
2. Check API endpoint paths match
3. Verify port numbers

## Support
For issues or questions, check:
- Browser console logs
- Backend server logs
- Network tab in browser DevTools
