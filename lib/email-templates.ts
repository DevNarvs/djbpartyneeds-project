// Email template functions for DJB Party Needs
// Returns { subject, html } for each email type
// Uses DJB branding: purple #6b21a8, clean layout

const baseStyle = `
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  max-width: 600px;
  margin: 0 auto;
  padding: 20px;
  color: #1a1a2e;
`;

const headerStyle = `
  text-align: center;
  padding: 20px 0;
  border-bottom: 2px solid #6b21a8;
`;

const footerStyle = `
  text-align: center;
  padding: 20px 0;
  margin-top: 30px;
  border-top: 1px solid #e5e7eb;
  color: #6b7280;
  font-size: 12px;
`;

const buttonStyle = `
  display: inline-block;
  padding: 12px 24px;
  background-color: #6b21a8;
  color: #ffffff;
  text-decoration: none;
  border-radius: 6px;
  font-weight: 600;
`;

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

function wrap(content: string): string {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background-color:#f9fafb;">
  <div style="${baseStyle}">
    <div style="${headerStyle}">
      <h1 style="color:#6b21a8;margin:0;font-size:24px;">DJB Party Needs</h1>
    </div>
    <div style="padding:20px 0;">
      ${content}
    </div>
    <div style="${footerStyle}">
      <p>DJB Party Needs</p>
      <p>Open daily: 8:00 AM - 8:00 PM</p>
      <p>This is an automated message. Please do not reply directly.</p>
    </div>
  </div>
</body>
</html>`;
}

export function welcomeTemplate(clientName: string): { subject: string; html: string } {
  return {
    subject: "Welcome to DJB Party Needs!",
    html: wrap(`
      <h2>Welcome, ${clientName}!</h2>
      <p>Thank you for creating an account with DJB Party Needs. We're excited to help make your next celebration unforgettable!</p>
      <p>With your account, you can:</p>
      <ul>
        <li>Browse our karaoke, tables, chairs, and tent rentals</li>
        <li>Book our indoor venue/function hall</li>
        <li>Choose from decoration packages</li>
        <li>Select pre-made party packages</li>
        <li>Track your bookings and payment status</li>
      </ul>
      <p style="text-align:center;margin-top:20px;">
        <a href="${appUrl}/rentals" style="${buttonStyle}">Browse Rentals</a>
      </p>
    `),
  };
}

export function bookingConfirmationTemplate(data: {
  clientName: string;
  bookingId: string;
  bookingType: string;
  items: { name: string; quantity: number }[];
  startDate: number;
  endDate: number;
  numberOfDays: number;
  deliveryAddress: string;
  totalAmount: number;
}): { subject: string; html: string } {
  const startStr = new Date(data.startDate).toLocaleDateString();
  const endStr = new Date(data.endDate).toLocaleDateString();
  const itemsList = data.items
    .map((i) => `<li>${i.quantity}x ${i.name}</li>`)
    .join("");

  return {
    subject: "Booking Confirmation - DJB Party Needs",
    html: wrap(`
      <h2>Booking Confirmed!</h2>
      <p>Hi ${data.clientName},</p>
      <p>Your booking has been received and is being processed.</p>
      <table style="width:100%;border-collapse:collapse;margin:15px 0;">
        <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb;font-weight:600;">Booking Type</td><td style="padding:8px;border-bottom:1px solid #e5e7eb;text-transform:capitalize;">${data.bookingType}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb;font-weight:600;">Dates</td><td style="padding:8px;border-bottom:1px solid #e5e7eb;">${startStr} - ${endStr} (${data.numberOfDays} day${data.numberOfDays > 1 ? "s" : ""})</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb;font-weight:600;">Delivery</td><td style="padding:8px;border-bottom:1px solid #e5e7eb;">8:00 AM at ${data.deliveryAddress}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb;font-weight:600;">Total</td><td style="padding:8px;border-bottom:1px solid #e5e7eb;font-weight:600;color:#6b21a8;">&#8369;${data.totalAmount.toLocaleString()}</td></tr>
      </table>
      <p><strong>Items:</strong></p>
      <ul>${itemsList}</ul>
      <p>Delivery will arrive at <strong>8:00 AM</strong> on ${startStr}. Pickup will be at <strong>8:00 AM</strong> the day after your rental ends.</p>
    `),
  };
}

export function bookingApprovedTemplate(data: {
  clientName: string;
  startDate: number;
  deliveryAddress: string;
}): { subject: string; html: string } {
  const startStr = new Date(data.startDate).toLocaleDateString();
  return {
    subject: "Your Booking is Confirmed - DJB Party Needs",
    html: wrap(`
      <h2>Booking Approved!</h2>
      <p>Hi ${data.clientName},</p>
      <p>Great news! Your booking has been confirmed by our team.</p>
      <p>We will deliver your items to <strong>${data.deliveryAddress}</strong> at <strong>8:00 AM on ${startStr}</strong>.</p>
      <p>If you have any questions, please don't hesitate to contact us.</p>
    `),
  };
}

export function bookingCancelledTemplate(data: {
  clientName: string;
  reason?: string;
}): { subject: string; html: string } {
  return {
    subject: "Booking Cancelled - DJB Party Needs",
    html: wrap(`
      <h2>Booking Cancelled</h2>
      <p>Hi ${data.clientName},</p>
      <p>Your booking has been cancelled.${data.reason ? ` Reason: ${data.reason}` : ""}</p>
      <p>If you have any questions or would like to rebook, please visit our website or contact us.</p>
      <p style="text-align:center;margin-top:20px;">
        <a href="${appUrl}/rentals" style="${buttonStyle}">Browse Rentals</a>
      </p>
    `),
  };
}

export function paymentReceiptTemplate(data: {
  clientName: string;
  amount: number;
  method: string;
  paidAt: number;
}): { subject: string; html: string } {
  const dateStr = new Date(data.paidAt).toLocaleDateString();
  return {
    subject: "Payment Receipt - DJB Party Needs",
    html: wrap(`
      <h2>Payment Received</h2>
      <p>Hi ${data.clientName},</p>
      <p>We have received your payment. Here are the details:</p>
      <table style="width:100%;border-collapse:collapse;margin:15px 0;">
        <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb;font-weight:600;">Amount</td><td style="padding:8px;border-bottom:1px solid #e5e7eb;">&#8369;${data.amount.toLocaleString()}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb;font-weight:600;">Method</td><td style="padding:8px;border-bottom:1px solid #e5e7eb;text-transform:capitalize;">${data.method}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #e5e7eb;font-weight:600;">Date</td><td style="padding:8px;border-bottom:1px solid #e5e7eb;">${dateStr}</td></tr>
      </table>
      <p>Thank you for your payment!</p>
    `),
  };
}

export function deliveryDispatchedTemplate(data: {
  clientName: string;
  deliveryAddress: string;
}): { subject: string; html: string } {
  return {
    subject: "Your Order is On the Way! - DJB Party Needs",
    html: wrap(`
      <h2>Delivery Dispatched!</h2>
      <p>Hi ${data.clientName},</p>
      <p>Your rental items are on their way to <strong>${data.deliveryAddress}</strong>.</p>
      <p>Expected arrival: <strong>8:00 AM</strong></p>
      <p>Please ensure someone is available to receive the delivery. Have a wonderful celebration!</p>
    `),
  };
}

export function bookingReminderTemplate(data: {
  clientName: string;
  startDate: number;
  deliveryAddress: string;
}): { subject: string; html: string } {
  const startStr = new Date(data.startDate).toLocaleDateString();
  return {
    subject: "Reminder: Your Delivery is Tomorrow! - DJB Party Needs",
    html: wrap(`
      <h2>Delivery Tomorrow!</h2>
      <p>Hi ${data.clientName},</p>
      <p>This is a friendly reminder that your rental delivery is scheduled for <strong>tomorrow, ${startStr} at 8:00 AM</strong>.</p>
      <p>Delivery address: <strong>${data.deliveryAddress}</strong></p>
      <p>Please make sure someone is available to receive the items. We look forward to making your event special!</p>
    `),
  };
}

export function pickupReminderTemplate(data: {
  clientName: string;
  pickupDate: number;
}): { subject: string; html: string } {
  const pickupStr = new Date(data.pickupDate).toLocaleDateString();
  return {
    subject: "Reminder: Pickup Scheduled Tomorrow at 8 AM - DJB Party Needs",
    html: wrap(`
      <h2>Pickup Tomorrow!</h2>
      <p>Hi ${data.clientName},</p>
      <p>Our team will be picking up your rental items <strong>tomorrow, ${pickupStr} at 8:00 AM</strong>.</p>
      <p>Please have all items ready and accessible for our pickup team. Thank you for choosing DJB Party Needs!</p>
    `),
  };
}

export function thankYouTemplate(clientName: string): { subject: string; html: string } {
  return {
    subject: "Thank You! - DJB Party Needs",
    html: wrap(`
      <h2>Thank You, ${clientName}!</h2>
      <p>We hope you had an amazing celebration! Thank you for choosing DJB Party Needs.</p>
      <p>We would love to serve you again for your next event. Check out our latest packages and promotions on our website.</p>
      <p style="text-align:center;margin-top:20px;">
        <a href="${appUrl}/packages" style="${buttonStyle}">View Packages</a>
      </p>
    `),
  };
}

export function passwordResetTemplate(resetLink: string): { subject: string; html: string } {
  return {
    subject: "Password Reset - DJB Party Needs",
    html: wrap(`
      <h2>Password Reset Request</h2>
      <p>We received a request to reset your password. Click the button below to set a new password:</p>
      <p style="text-align:center;margin:20px 0;">
        <a href="${resetLink}" style="${buttonStyle}">Reset Password</a>
      </p>
      <p>This link will expire in 1 hour. If you did not request this reset, you can safely ignore this email.</p>
    `),
  };
}
