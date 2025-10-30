import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { Transporter } from 'nodemailer';

/**
 * Email service for sending transactional emails
 * Handles collaborator invitations, notifications, and other email communications
 */
@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: Transporter;

  constructor() {
    this.initializeTransporter();
  }

  /**
   * Initialize the email transporter with configuration from environment variables
   */
  private initializeTransporter() {
    try {
      this.transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.EMAIL_PORT || '587'),
        secure: false, // Use TLS
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASSWORD,
        },
      });

      this.logger.log('Email transporter initialized successfully');
    } catch (error) {
      this.logger.error('Failed to initialize email transporter', error);
    }
  }

  /**
   * Send a collaborator invitation email
   */
  async sendCollaboratorInvitation(params: {
    inviteeEmail: string;
    inviteeName: string;
    inviterName: string;
    eventTitle: string;
    eventDate: Date;
    eventLocation: string;
    token: string;
    message?: string;
  }): Promise<void> {
    const {
      inviteeEmail,
      inviteeName,
      inviterName,
      eventTitle,
      eventDate,
      eventLocation,
      token,
      message,
    } = params;

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const acceptLink = `${frontendUrl}/organizer/invitations?token=${token}&action=accept`;
    const rejectLink = `${frontendUrl}/organizer/invitations?token=${token}&action=reject`;
    const dashboardLink = `${frontendUrl}/organizer/invitations`;

    const formattedDate = new Date(eventDate).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const mailOptions = {
      from: `"IEEE Event Platform" <${process.env.EMAIL_USER}>`,
      to: inviteeEmail,
      subject: `🤝 Collaboration Invitation: ${eventTitle}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              background-color: #f5f5f5;
              margin: 0;
              padding: 0;
            }
            .container {
              max-width: 600px;
              margin: 20px auto;
              background: white;
              border-radius: 8px;
              overflow: hidden;
              box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            }
            .header {
              background: linear-gradient(135deg, #00629B 0%, #004A7C 100%);
              color: white;
              padding: 30px;
              text-align: center;
            }
            .header h1 {
              margin: 0;
              font-size: 24px;
              font-weight: 600;
            }
            .content {
              padding: 30px;
            }
            .greeting {
              font-size: 18px;
              color: #333;
              margin-bottom: 20px;
            }
            .event-card {
              background: #f8f9fa;
              border-left: 4px solid #00629B;
              padding: 20px;
              margin: 25px 0;
              border-radius: 4px;
            }
            .event-title {
              font-size: 20px;
              font-weight: 600;
              color: #00629B;
              margin: 0 0 10px 0;
            }
            .event-details {
              color: #666;
              margin: 8px 0;
              font-size: 14px;
            }
            .event-details strong {
              color: #333;
            }
            .message-box {
              background: #fffbf0;
              border-left: 3px solid #ffc107;
              padding: 15px;
              margin: 20px 0;
              font-style: italic;
              color: #666;
            }
            .benefits {
              margin: 25px 0;
            }
            .benefits ul {
              margin: 10px 0;
              padding-left: 20px;
            }
            .benefits li {
              margin: 8px 0;
              color: #555;
            }
            .button-group {
              margin: 30px 0;
              text-align: center;
            }
            .button {
              display: inline-block;
              padding: 14px 32px;
              margin: 8px;
              text-decoration: none;
              border-radius: 6px;
              font-weight: 600;
              font-size: 16px;
              transition: all 0.3s;
            }
            .button-accept {
              background: #00629B;
              color: white;
            }
            .button-accept:hover {
              background: #004A7C;
            }
            .button-decline {
              background: #e0e0e0;
              color: #333;
            }
            .button-decline:hover {
              background: #d0d0d0;
            }
            .footer {
              background: #f8f9fa;
              padding: 20px 30px;
              text-align: center;
              color: #666;
              font-size: 13px;
            }
            .footer a {
              color: #00629B;
              text-decoration: none;
            }
            @media only screen and (max-width: 600px) {
              .container {
                margin: 0;
                border-radius: 0;
              }
              .content {
                padding: 20px;
              }
              .button {
                display: block;
                margin: 10px 0;
              }
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🤝 Event Collaboration Invitation</h1>
            </div>
            
            <div class="content">
              <p class="greeting">Hi <strong>${inviteeName}</strong>,</p>
              
              <p>
                <strong>${inviterName}</strong> has invited you to collaborate as a co-organizer for the following event:
              </p>
              
              <div class="event-card">
                <h2 class="event-title">${eventTitle}</h2>
                <p class="event-details">
                  <strong>📅 Date:</strong> ${formattedDate}<br>
                  <strong>📍 Location:</strong> ${eventLocation}
                </p>
              </div>
              
              ${message ? `
              <div class="message-box">
                <strong>Personal message from ${inviterName}:</strong><br>
                "${message}"
              </div>
              ` : ''}
              
              <div class="benefits">
                <p><strong>As a collaborator, you will be able to:</strong></p>
                <ul>
                  <li>✅ View and edit event details</li>
                  <li>✅ Manage event registrations and attendees</li>
                  <li>✅ Check-in participants</li>
                  <li>✅ Access event analytics and reports</li>
                  <li>✅ Communicate with attendees</li>
                  <li>✅ Co-manage speakers and sponsors</li>
                </ul>
              </div>
              
              <div class="button-group">
                <a href="${acceptLink}" class="button button-accept">
                  ✓ Accept Invitation
                </a>
                <a href="${rejectLink}" class="button button-decline">
                  ✗ Decline Invitation
                </a>
              </div>
              
              <p style="text-align: center; color: #666; font-size: 14px; margin-top: 20px;">
                You can also manage this invitation from your 
                <a href="${dashboardLink}" style="color: #00629B; text-decoration: none;">organizer dashboard</a>.
              </p>
            </div>
            
            <div class="footer">
              <p>
                This invitation was sent by the IEEE Event Platform.<br>
                If you have any questions, please contact the event organizer.
              </p>
              <p style="margin-top: 15px;">
                © ${new Date().getFullYear()} IEEE Event Platform. All rights reserved.
              </p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      this.logger.log(`Collaborator invitation email sent to ${inviteeEmail}`);
    } catch (error) {
      this.logger.error(`Failed to send invitation email to ${inviteeEmail}`, error);
      throw error;
    }
  }

  /**
   * Send a notification that an invitation was accepted
   */
  async sendInvitationAcceptedNotification(params: {
    organizerEmail: string;
    organizerName: string;
    collaboratorName: string;
    eventTitle: string;
  }): Promise<void> {
    const { organizerEmail, organizerName, collaboratorName, eventTitle } = params;

    const mailOptions = {
      from: `"IEEE Event Platform" <${process.env.EMAIL_USER}>`,
      to: organizerEmail,
      subject: `✅ ${collaboratorName} accepted your collaboration invitation`,
      html: `
        <!DOCTYPE html>
        <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #00629B;">Great News!</h2>
            <p>Hi ${organizerName},</p>
            <p>
              <strong>${collaboratorName}</strong> has accepted your invitation to collaborate on:
            </p>
            <div style="background: #f0f8ff; padding: 15px; border-left: 4px solid #00629B; margin: 20px 0;">
              <h3 style="margin: 0; color: #00629B;">${eventTitle}</h3>
            </div>
            <p>
              ${collaboratorName} is now a co-organizer and can help you manage the event.
            </p>
            <p style="color: #666; font-size: 13px; margin-top: 30px;">
              IEEE Event Platform
            </p>
          </div>
        </body>
        </html>
      `,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      this.logger.log(`Acceptance notification sent to ${organizerEmail}`);
    } catch (error) {
      this.logger.error(`Failed to send acceptance notification to ${organizerEmail}`, error);
    }
  }

  /**
   * Send QR code email to user for event checkin
   */
  async sendQrCodeEmail(params: {
    userEmail: string;
    userName: string;
    eventTitle: string;
    eventDate: Date;
    eventLocation: string;
    qrCheckinCode: string;
    qrCodeBuffer: Buffer;
  }): Promise<void> {
    const {
      userEmail,
      userName,
      eventTitle,
      eventDate,
      eventLocation,
      qrCheckinCode,
      qrCodeBuffer,
    } = params;

    // Convert buffer to base64 for inline embedding as fallback
    const qrCodeBase64 = qrCodeBuffer.toString('base64');
    const qrCodeDataUrl = `data:image/png;base64,${qrCodeBase64}`;

    const formattedDate = new Date(eventDate).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const mailOptions = {
      from: `"IEEE Event Platform" <${process.env.EMAIL_USER}>`,
      to: userEmail,
      subject: `🎫 Your Check-in QR Code for ${eventTitle}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              background-color: #f5f5f5;
              margin: 0;
              padding: 0;
            }
            .container {
              max-width: 600px;
              margin: 20px auto;
              background: white;
              border-radius: 8px;
              overflow: hidden;
              box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            }
            .header {
              background: linear-gradient(135deg, #00629B 0%, #004A7C 100%);
              color: white;
              padding: 30px;
              text-align: center;
            }
            .header h1 {
              margin: 0;
              font-size: 24px;
              font-weight: 600;
            }
            .content {
              padding: 30px;
            }
            .greeting {
              font-size: 18px;
              color: #333;
              margin-bottom: 20px;
            }
            .event-card {
              background: #f8f9fa;
              border-left: 4px solid #00629B;
              padding: 20px;
              margin: 25px 0;
              border-radius: 4px;
            }
            .event-title {
              font-size: 20px;
              font-weight: 600;
              color: #00629B;
              margin: 0 0 10px 0;
            }
            .event-details {
              color: #666;
              margin: 8px 0;
              font-size: 14px;
            }
            .event-details strong {
              color: #333;
            }
            .qr-section {
              text-align: center;
              margin: 30px 0;
              padding: 20px;
              background: #f8f9fa;
              border-radius: 8px;
            }
            .qr-code {
              margin: 20px 0;
            }
            .qr-code img {
              border: 2px solid #00629B;
              border-radius: 8px;
              padding: 10px;
              background: white;
            }
            .instructions {
              background: #fffbf0;
              border-left: 3px solid #ffc107;
              padding: 15px;
              margin: 20px 0;
              border-radius: 4px;
            }
            .instructions h3 {
              margin: 0 0 10px 0;
              color: #333;
            }
            .instructions ul {
              margin: 10px 0;
              padding-left: 20px;
            }
            .instructions li {
              margin: 5px 0;
              color: #555;
            }
            .important {
              background: #e8f4fd;
              border-left: 3px solid #00629B;
              padding: 15px;
              margin: 20px 0;
              border-radius: 4px;
            }
            .important h3 {
              margin: 0 0 10px 0;
              color: #00629B;
            }
            .footer {
              background: #f8f9fa;
              padding: 20px 30px;
              text-align: center;
              color: #666;
              font-size: 13px;
            }
            .footer a {
              color: #00629B;
              text-decoration: none;
            }
            @media only screen and (max-width: 600px) {
              .container {
                margin: 0;
                border-radius: 0;
              }
              .content {
                padding: 20px;
              }
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎫 Your Event Check-in QR Code</h1>
            </div>
            
            <div class="content">
              <p class="greeting">Hi <strong>${userName}</strong>,</p>
              
              <p>
                Great news! Your registration for the following event has been <strong>confirmed</strong>:
              </p>
              
              <div class="event-card">
                <h2 class="event-title">${eventTitle}</h2>
                <p class="event-details">
                  <strong>📅 Date & Time:</strong> ${formattedDate}<br>
                  <strong>📍 Location:</strong> ${eventLocation}
                </p>
              </div>

              <div class="qr-section">
                <h3 style="color: #00629B; margin-bottom: 15px;">Your Check-in QR Code</h3>
                <div class="qr-code">
                  <img src="cid:qr-code" alt="QR Code for ${eventTitle}" style="max-width: 250px; height: auto;" onerror="this.src='${qrCodeDataUrl}'">
                </div>
                <p style="color: #666; font-size: 14px; margin-top: 10px;">
                  <strong>Code:</strong> ${qrCheckinCode}
                </p>
              </div>

              <div class="instructions">
                <h3>📱 How to Use Your QR Code:</h3>
                <ul>
                  <li><strong>Save this email</strong> on your phone for easy access</li>
                  <li><strong>Show the QR code</strong> to event organizers at check-in</li>
                  <li><strong>Keep your phone charged</strong> - you'll need it for check-in</li>
                  <li><strong>Arrive on time</strong> - QR codes are valid for the event duration</li>
                </ul>
              </div>

              <div class="important">
                <h3>⚠️ Important Information:</h3>
                <p>
                  • This QR code is unique to you and this event<br>
                  • Do not share your QR code with others<br>
                  • If you lose this email, contact the event organizers<br>
                  • The QR code will be scanned at the event entrance
                </p>
              </div>

              <p style="text-align: center; color: #666; font-size: 14px; margin-top: 30px;">
                We look forward to seeing you at the event!
              </p>
            </div>
            
            <div class="footer">
              <p>
                This QR code was generated by the IEEE Event Platform.<br>
                If you have any questions, please contact the event organizers.
              </p>
              <p style="margin-top: 15px;">
                © ${new Date().getFullYear()} IEEE Event Platform. All rights reserved.
              </p>
            </div>
          </div>
        </body>
        </html>
      `,
      attachments: [
        {
          filename: `qr-code-${eventTitle.replace(/[^a-zA-Z0-9]/g, '-')}.png`,
          content: qrCodeBuffer,
          contentType: 'image/png',
          cid: 'qr-code',
          contentDisposition: 'inline'
        }
      ]
    };

    try {
      this.logger.log(`Sending QR code email to ${userEmail} with buffer size: ${qrCodeBuffer.length} bytes`);
      await this.transporter.sendMail(mailOptions);
      this.logger.log(`QR code email sent successfully to ${userEmail} for event ${eventTitle}`);
    } catch (error) {
      this.logger.error(`Failed to send QR code email to ${userEmail}`, error);
      throw error;
    }
  }

  /**
   * Generic email sending method for queue processor
   * @param to - Recipient email address
   * @param subject - Email subject
   * @param template - Template name (not used in basic implementation)
   * @param context - Email context/data
   */
  async sendEmail(
    to: string,
    subject: string,
    template: string,
    context: any,
  ): Promise<void> {
    const mailOptions = {
      from: `"IEEE Tunisia Section" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html: this.renderTemplate(template, context),
    };

    try {
      this.logger.log(`Sending email to ${to} with template ${template}`);
      await this.transporter.sendMail(mailOptions);
      this.logger.log(`Email sent successfully to ${to}`);
    } catch (error) {
      this.logger.error(`Failed to send email to ${to}`, error);
      throw error;
    }
  }

  /**
   * Simple template renderer
   * In production, use a proper template engine like Handlebars or EJS
   */
  private renderTemplate(template: string, context: any): string {
    // Basic template rendering - replace {{variable}} with context values
    let html = template;
    
    Object.keys(context).forEach((key) => {
      const regex = new RegExp(`{{${key}}}`, 'g');
      html = html.replace(regex, context[key]);
    });

    return html;
  }
}
