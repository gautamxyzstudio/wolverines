export interface ContactUsData {
  id: string;
  fullName: string;
  countryCode: string;
  contactNumber: string;
  email: string;
  message: string | null;
}

export interface CampRegistrationData {
  id: string;
  campType: string;
  parentGuardianName: string;
  relationToChild?: string | null;
  email: string;
  countryCode: string;
  contactNumber: string;
  secondaryCountryCode?: string | null;
  secondaryContactNumber?: string | null;
  address?: string | null;
  city?: string | null;
  postalCode?: string | null;
  country?: string | null;
  children: any;
  subtotal?: any;
  siblingDiscount?: any;
  processingFee?: any;
  totalAmount: any;
  paymentStatus: string;
  registrationId: string;
  message?: string | null;
}

export interface DonationData {
  donorName: string;
  email: string;
  countryCode?: string;
  contactNumber?: string;
  amount: any;
  currency?: string;
  acknowledgement?: string;
}

export interface JoinOurClubData {
  id?: string;
  childName: string;
  dateOfBirth?: string | Date;
  gender?: string;
  parentGuardianName: string;
  relationToChild?: string;
  email: string;
  countryCode: string;
  contactNumber: string;
  secondaryCountryCode?: string | null;
  secondaryContactNumber?: string | null;
  address?: string | null;
  city?: string | null;
  postalCode?: string | null;
  country?: string | null;
  message?: string;
}

function calculateAge(
  dateOfBirth: string | Date | null | undefined,
): number | null {
  if (!dateOfBirth) return null;

  const dob = new Date(dateOfBirth);

  if (Number.isNaN(dob.getTime())) {
    return null;
  }

  const today = new Date();

  let age = today.getFullYear() - dob.getFullYear();

  const monthDifference = today.getMonth() - dob.getMonth();

  if (
    monthDifference < 0 ||
    (monthDifference === 0 && today.getDate() < dob.getDate())
  ) {
    age--;
  }

  return age >= 0 ? age : null;
}

// ----------------------------------------------------------------------
// User & Admin HTML Email Shells
// ----------------------------------------------------------------------

type EmailShellOptions = {
  title: string;
  preheader?: string;
  badgeText?: string;
  badgeBg?: string;
  contentHtml: string;
  footerNote?: string;
};

function getUserEmailShell({
  title,
  preheader,
  badgeText,
  badgeBg = "#D9001B",
  contentHtml,
  footerNote,
}: EmailShellOptions) {
  const siteUrl =
    process.env.LIVE_URL ||
    "https://demo.thewolverines.ca";

  // Place the logo in Next.js public/, for example:
  // public/wolverines-email-logo.png
  //
  // Email clients need an absolute URL, so the email uses the deployed
  // website URL rather than a relative /images/... path.
  const logoUrl =
    process.env.WOLVERINES_EMAIL_LOGO_URL ||
    `${siteUrl.replace(/\/$/, "")}/images/logo.png`;

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light only">
  <meta name="supported-color-schemes" content="light">
  <title>${title}</title>

  <style>
    body, table, td, a {
      -webkit-text-size-adjust:100%;
      -ms-text-size-adjust:100%;
    }

    table, td {
      mso-table-lspace:0pt;
      mso-table-rspace:0pt;
    }

    img {
      -ms-interpolation-mode:bicubic;
      border:0;
      outline:none;
      text-decoration:none;
      display:block;
    }

    body {
      margin:0;
      padding:0;
      width:100% !important;
      background-color:#f4f4f4;
      font-family:Arial,Helvetica,sans-serif;
      color-scheme:light;
    }

    a {
      color:#D9001B;
    }

    @media (prefers-color-scheme: dark) {
      .brand-header, .admin-header {
        background:#D9001B !important;
        background-color:#D9001B !important;
      }
      .brand-logo, .admin-logo {
        background:#D9001B !important;
        background-color:#D9001B !important;
      }
    }

    @media only screen and (max-width:620px) {
      .email-container {
        width:100% !important;
      }

      .email-body {
        padding:28px 20px 24px !important;
      }

      .brand-logo {
        width:230px !important;
        max-width:80% !important;
      }

      .social-icon {
        width:44px !important;
        height:44px !important;
      }
    }
  </style>
</head>

<body
  bgcolor="#f4f4f4"
  style="margin:0;padding:24px 10px;background:#f4f4f4;background-color:#f4f4f4;"
>
  ${
    preheader
      ? `
  <div style="
    display:none;
    max-height:0;
    overflow:hidden;
    mso-hide:all;
    font-size:1px;
    line-height:1px;
    color:#ffffff;
  ">${preheader}</div>
  `
      : ""
  }

  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
    <tr>
      <td align="center">

        <table
          role="presentation"
          class="email-container"
          border="0"
          cellpadding="0"
          cellspacing="0"
          width="600"
          bgcolor="#ffffff"
          style="width:100%;max-width:600px;background:#ffffff;"
        >

          <!-- HEADER -->
          <tr>
            <td
              class="brand-header"
              align="center"
              bgcolor="#D9001B"
              style="background:#D9001B !important;background-color:#D9001B !important;padding:24px 20px 22px;"
            >
              <!--
                The important brand text is part of the logo image.
                This avoids Gmail/Outlook dark-mode text inversion.
              -->
              <a
                href="${siteUrl}"
                target="_blank"
                style="display:inline-block;text-decoration:none;"
              >
                <img
                  class="brand-logo"
                  src="${logoUrl}"
                  width="260"
                  alt="The Wolverines Field Hockey Club • Abbotsford"
                  style="display:block;width:260px;max-width:100%;height:auto;border:0;outline:none;text-decoration:none;background:#D9001B;background-color:#D9001B;"
                >
              </a>

              ${
                badgeText
                  ? `
              <div style="margin-top:16px;">
                <span
                  style="display:inline-block;background:${badgeBg};color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:16px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;padding:7px 14px;border-radius:4px;"
                >${badgeText}</span>
              </div>
              `
                  : ""
              }
            </td>
          </tr>

          <!-- BODY -->
          <tr>
            <td
              class="email-body"
              bgcolor="#ffffff"
              style="padding:34px 32px 30px;background:#ffffff;"
            >
              ${contentHtml}
            </td>
          </tr>

          <!-- RED FOOTER -->
          <tr>
            <td
              align="center"
              bgcolor="#D9001B"
              style="background:#D9001B;padding:30px 24px;"
            >
              <p
                style="margin:0 0 9px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:22px;font-weight:700;color:#ffffff;"
              >
                Thank you for being part of The Wolverines community.
              </p>

              <p
                style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:20px;color:#ffffff;"
              >
                Questions? Call
                <a
                  href="tel:+16047101373"
                  style="color:#ffffff;text-decoration:underline;font-weight:700;"
                >+1 (604) 710-1373</a>
                <br>
                <a
                  href="mailto:support@thewolverines.ca"
                  style="color:#ffffff;text-decoration:underline;"
                >support@thewolverines.ca</a>
              </p>
            </td>
          </tr>

          <!-- BLACK SOCIAL FOOTER -->
          <tr>
            <td
              align="center"
              bgcolor="#000000"
              style="background:#000000;padding:28px 24px 30px;"
            >
              <div
                style="font-family:Arial,Helvetica,sans-serif;font-size:20px;line-height:26px;font-weight:900;letter-spacing:1.5px;color:#ffffff;text-transform:uppercase;"
              >
                THE WOLVERINES
              </div>

              <p
                style="margin:8px 0 20px;font-family:Arial,Helvetica,sans-serif;font-size:18px;line-height:24px;font-weight:800;color:#ffffff;letter-spacing:1px;"
              >
                STAY CONNECTED
              </p>

              <table role="presentation" border="0" cellpadding="0" cellspacing="0" align="center">
                <tr>

                  <!-- FACEBOOK -->
                  <td align="center" valign="top" style="padding:0 12px;">
                    <a
                      href="https://www.facebook.com/people/Wolverines-FHC/100093636536434/"
                      target="_blank"
                      style="text-decoration:none;display:inline-block;"
                    >
                      <img
                        class="social-icon"
                        src="https://img.icons8.com/color/96/facebook-new.png"
                        width="48"
                        height="48"
                        alt="Facebook"
                        style="display:block;width:48px;height:48px;border:0;outline:none;text-decoration:none;"
                      >
                    </a>
                    <p
                      style="margin:7px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:18px;font-weight:700;color:#ffffff;"
                    >Facebook</p>
                  </td>

                  <!-- INSTAGRAM -->
                  <td align="center" valign="top" style="padding:0 12px;">
                    <a
                      href="https://www.instagram.com/thewolverines.ca/"
                      target="_blank"
                      style="text-decoration:none;display:inline-block;"
                    >
                      <img
                        class="social-icon"
                        src="https://img.icons8.com/color/96/instagram-new--v1.png"
                        width="48"
                        height="48"
                        alt="Instagram"
                        style="display:block;width:48px;height:48px;border:0;outline:none;text-decoration:none;"
                      >
                    </a>
                    <p
                      style="margin:7px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:18px;font-weight:700;color:#ffffff;"
                    >Instagram</p>
                  </td>

                </tr>
              </table>

              <p
                style="margin:20px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:17px;color:#b8b8b8;"
              >
                The Wolverines Field Hockey Club<br>
                Abbotsford, British Columbia, Canada
              </p>

              ${
                footerNote
                  ? `
              <p style="margin:12px 0 0;padding-top:10px;border-top:1px solid #222222;font-family:Arial,Helvetica,sans-serif;font-size:10px;line-height:15px;color:#666666;">
                ${footerNote}
              </p>
              `
                  : ""
              }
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

function getAdminEmailShell({
  title,
  preheader,
  badgeText,
  badgeBg = "#D9001B",
  contentHtml,
  footerNote,
}: EmailShellOptions) {
  const siteUrl =
    process.env.LIVE_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.SITE_URL ||
    "https://demo.thewolverines.ca";

  // IMPORTANT: this must be the publicly reachable Next.js logo URL.
  // Your local file is: public/images/logo.png
  const logoUrl =
    process.env.WOLVERINES_EMAIL_LOGO_URL ||
    `${siteUrl.replace(/\/$/, "")}/images/logo.png`;

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light only">
  <meta name="supported-color-schemes" content="light">
  <title>${title}</title>

  <style>
    body, table, td, a {
      -webkit-text-size-adjust:100%;
      -ms-text-size-adjust:100%;
    }

    table, td {
      mso-table-lspace:0pt;
      mso-table-rspace:0pt;
    }

    img {
      -ms-interpolation-mode:bicubic;
      border:0;
      outline:none;
      text-decoration:none;
      display:block;
    }

    body {
      margin:0;
      padding:0;
      width:100% !important;
      background:#eef0f2;
      font-family:Arial,Helvetica,sans-serif;
      color-scheme:light;
    }

    @media only screen and (max-width:620px) {
      .admin-container {
        width:100% !important;
      }

      .admin-content {
        padding:24px 20px 26px !important;
      }

      .admin-logo {
        width:220px !important;
        max-width:85% !important;
        margin:0 auto !important;
      }
    }
  </style>
</head>

<body
  bgcolor="#eef0f2"
  style="margin:0;padding:24px 10px;background:#eef0f2;background-color:#eef0f2;"
>
  ${
    preheader
      ? `
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:#ffffff;">
    ${preheader}
  </div>
  `
      : ""
  }

  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
    <tr>
      <td align="center">

        <table
          role="presentation"
          class="admin-container"
          border="0"
          cellpadding="0"
          cellspacing="0"
          width="600"
          bgcolor="#ffffff"
          style="width:100%;max-width:600px;background:#ffffff;border:1px solid #dfe3e8;"
        >

          <!-- ADMIN HEADER -->
          <tr>
            <td
              class="admin-header"
              align="center"
              bgcolor="#D9001B"
              style="background:#D9001B !important;background-color:#D9001B !important;padding:22px 20px 20px;"
            >
              <!-- Centered brand logo -->
              <a
                href="${siteUrl}"
                target="_blank"
                style="display:block;text-decoration:none;text-align:center;"
              >
                <img
                  class="admin-logo"
                  src="${logoUrl}"
                  width="230"
                  alt="The Wolverines Field Hockey Club"
                  style="display:block;width:230px;max-width:85%;height:auto;margin:0 auto;border:0;outline:none;text-decoration:none;"
                >
              </a>

              <!-- Separate dark badge so it does not blend into the red header -->
              ${
                badgeText
                  ? `
              <div style="margin-top:14px;text-align:center;">
                <span
                  style="display:inline-block;background:#111111 !important;background-color:#111111 !important;color:#ffffff !important;font-family:Arial,Helvetica,sans-serif;font-size:10px;line-height:14px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;padding:7px 14px;border-radius:4px;border:1px solid rgba(255,255,255,.18);"
                >${badgeText}</span>
              </div>
              `
                  : ""
              }
            </td>
          </tr>

          <!-- ADMIN TITLE BAR -->
          <tr>
            <td
              bgcolor="#f7f7f7"
              style="background:#f7f7f7;border-bottom:1px solid #e5e7eb;padding:18px 26px;"
            >
              <h1 style="margin:4px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:21px;line-height:28px;font-weight:800;color:#111111;">
                ${title}
              </h1>
            </td>
          </tr>

          <!-- ADMIN CONTENT -->
          <tr>
            <td
              class="admin-content"
              bgcolor="#ffffff"
              style="padding:28px 26px 30px;background:#ffffff;"
            >
              ${contentHtml}
            </td>
          </tr>

          <!-- ADMIN FOOTER -->
          <tr>
            <td
              bgcolor="#111111"
              style="background:#111111;padding:18px 26px;"
            >
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td
                    align="left"
                    style="font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:17px;color:#9ca3af;"
                  >
                    The Wolverines Field Hockey Club<br>
                    Abbotsford, British Columbia, Canada
                  </td>

                  <td
                    align="right"
                    style="font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:17px;"
                  >
                    <a
                      href="mailto:support@thewolverines.ca"
                      style="color:#ffffff;text-decoration:none;"
                    >support@thewolverines.ca</a>
                    <br>
                    <a
                      href="tel:+16047101373"
                      style="color:#ffffff;text-decoration:none;"
                    >+1 (604) 710-1373</a>
                  </td>
                </tr>
              </table>

              ${
                footerNote
                  ? `
              <div style="margin-top:12px;padding-top:10px;border-top:1px solid #292929;font-family:Arial,Helvetica,sans-serif;font-size:10px;line-height:15px;color:#6b7280;">
                ${footerNote}
              </div>
              `
                  : ""
              }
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

// ----------------------------------------------------------------------
// Helper: Get Admin Notification Recipients
// ----------------------------------------------------------------------

export function getAdminNotificationRecipients(): { email: string }[] {
  const envVal = process.env.ADMIN_NOTIFICATION_EMAIL;
  if (!envVal) return [];

  return envVal
    .split(/[,;]+/)
    .map((email) => email.trim())
    .filter(Boolean)
    .map((email) => ({ email }));
}

// ----------------------------------------------------------------------
// 1. Contact Us & Player Inquiry Notifications
// ----------------------------------------------------------------------

// Sent to Admin
export async function sendContactUsNotification(contact: ContactUsData) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "The Wolverines";
  const adminRecipients = getAdminNotificationRecipients();

  if (!apiKey || !senderEmail || adminRecipients.length === 0) {
    throw new Error("Brevo email configuration missing");
  }

  const htmlContent = getAdminEmailShell({
    title: "New Contact Us Message",
    preheader: `New inquiry from ${contact.fullName}`,
    badgeText: "General Inquiry",
    badgeBg: "#D32F2F",
    contentHtml: `
      <div style="margin-bottom: 24px;">
        <h2 style="margin: 0 0 6px 0; font-size: 18px; font-weight: 700; color: #111827;">
          New Message Received
        </h2>
        <p style="margin: 0; font-size: 13px; color: #6b7280;">
          A new enquiry has been submitted through the website.
        </p>
      </div>

      <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; margin-bottom: 24px; font-size: 13px;">
        <tr>
          <td style="padding: 12px 16px; border-bottom: 1px solid #e5e7eb; color: #6b7280; width: 140px; font-weight: 600;">Sender Name:</td>
          <td style="padding: 12px 16px; border-bottom: 1px solid #e5e7eb; color: #111827; font-weight: 700;">${contact.fullName}</td>
        </tr>
        <tr>
          <td style="padding: 12px 16px; border-bottom: 1px solid #e5e7eb; color: #6b7280; font-weight: 600;">Email Address:</td>
          <td style="padding: 12px 16px; border-bottom: 1px solid #e5e7eb; color: #111827;">
            <a href="mailto:${contact.email}" style="color: #D32F2F; text-decoration: none; font-weight: 600;">${contact.email}</a>
          </td>
        </tr>
        <tr>
          <td style="padding: 12px 16px; color: #6b7280; font-weight: 600;">Contact Phone:</td>
          <td style="padding: 12px 16px; color: #111827; font-weight: 600;">
            <a href="tel:${contact.countryCode}${contact.contactNumber}" style="color: #111827; text-decoration: none;">${contact.countryCode} ${contact.contactNumber}</a>
          </td>
        </tr>
      </table>

      <h3 style="margin: 0 0 10px 0; font-size: 14px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #374151;">
        Message / Inquiry Content
      </h3>
      <div style="background-color: #fdf2f2; border-left: 4px solid #D32F2F; border-radius: 0 8px 8px 0; padding: 16px; font-size: 14px; color: #1f2937; line-height: 1.6; white-space: pre-wrap;">${contact.message || "No specific message provided."}</div>
    `,
    footerNote: `Inquiry Reference ID: ${contact.id}`,
  });

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": apiKey,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: adminRecipients,
      subject: `New Inquiry from ${contact.fullName} - The Wolverines`,
      htmlContent,
    }),
  });

  if (!response.ok) {
    const errorData = await response.text();
    throw new Error(
      `Brevo contact us admin email failed: ${response.status} ${errorData}`,
    );
  }

  return await response.json();
}

// Sent to User
export async function sendContactUsUserAcknowledgment(contact: ContactUsData) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "The Wolverines";

  if (!apiKey || !senderEmail) return;

  const htmlContent = getUserEmailShell({
    title: "Thank You for Contacting The Wolverines",
    preheader: "We have received your enquiry and will be in touch shortly.",
    badgeText: "Inquiry Received",
    badgeBg: "#16a34a",
    contentHtml: `
      <div style="margin-bottom: 24px;">
        <h2 style="margin: 0 0 8px 0; font-size: 20px; font-weight: 700; color: #111827;">
          Hello ${contact.fullName},
        </h2>
        <p style="margin: 0; font-size: 14px; color: #4b5563; line-height: 1.6;">
          Thank you for reaching out to <strong>The Wolverines Field Hockey Club</strong>! We have successfully received your inquiry.
        </p>
      </div>

      <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
        <h3 style="margin: 0 0 12px 0; font-size: 14px; font-weight: 700; text-transform: uppercase; color: #111827;">
          What Happens Next?
        </h3>
        <p style="margin: 0 0 10px 0; font-size: 13px; color: #4b5563;">
          Our coaching staff and administration team in Abbotsford review all enquiries promptly. We will contact you at <strong>${contact.email}</strong> or <strong>${contact.countryCode} ${contact.contactNumber}</strong> shortly.
        </p>
        <p style="margin: 0; font-size: 13px; color: #4b5563;">
          If your request is urgent, feel free to give us a direct call at <a href="tel:+16047101373" style="color: #D32F2F; font-weight: 600; text-decoration: none;">+1 (604) 710-1373</a>.
        </p>
      </div>

      <div style="text-align: center; margin-top: 28px;">
        <p style="margin: 0; font-size: 13px; color: #6b7280;">
          Warm regards,<br />
          <strong style="color: #111827;">The Wolverines Coaching &amp; Leadership Team</strong>
        </p>
      </div>
    `,
  });

  try {
    await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": apiKey,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email: contact.email, name: contact.fullName }],
        subject: "We Received Your Message - The Wolverines Field Hockey Club",
        htmlContent,
      }),
    });
  } catch (err) {
    console.error("Failed to send contact us user acknowledgment email:", err);
  }
}

// Backward compatibility alias
export const sendRegistrationNotification = sendContactUsNotification;

// ----------------------------------------------------------------------
// 2. Summer & Winter Camp Registrations (Payment Successful)
// ----------------------------------------------------------------------

function buildCampChildrenRows(childrenList: any[]): string {
  return childrenList
    .map((c: any, index: number) => {
      const age =
        c.age !== undefined && c.age !== null
          ? c.age
          : calculateAge(c.dateOfBirth) ?? calculateAge(c.dob);
      const tierInfo = c.tierLabel
        ? ` &bull; ${c.tierLabel}${c.discountLabel && c.discountPercent > 0 ? ` (${c.discountLabel})` : ""}`
        : "";
      const feePart =
        c.fee !== undefined && c.fee !== null
          ? `<div style="font-weight:700;color:#111827;margin-top:2px;">$${Number(c.fee).toFixed(2)} CAD</div>`
          : "";

      return `
      <tr style="border-bottom: 1px solid #e5e7eb;">
        <td style="padding: 10px 12px; font-weight: 600; color: #111827;">
          ${index + 1}. ${c.name || c.childName || "Child"}${tierInfo ? `<div style="font-size:11px;font-weight:500;color:#6b7280;margin-top:2px;">${tierInfo.replace(/^ &bull; /, "")}</div>` : ""}
        </td>

        <td style="padding: 10px 12px; color: #4b5563;">
          ${age !== null && age !== undefined ? `${age} yrs` : "N/A"}
          (${c.gender || "N/A"})
          ${feePart}
        </td>
      </tr>
    `;
    })
    .join("");
}

// Sent to Admin
export async function sendCampRegistrationNotification(
  registration: CampRegistrationData,
) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "The Wolverines";
  const adminRecipients = getAdminNotificationRecipients();

  if (!apiKey || !senderEmail || adminRecipients.length === 0) {
    throw new Error("Brevo email configuration is missing");
  }

  const childrenList = Array.isArray(registration.children)
    ? registration.children
    : typeof registration.children === "string"
      ? JSON.parse(registration.children || "[]")
      : [];

  const childrenRows = buildCampChildrenRows(childrenList);

  const formattedTotal = Number(registration.totalAmount || 0).toFixed(2);
  const campName =
    registration.campType?.toUpperCase() === "WINTER"
      ? "Winter Development Program 2026–2027"
      : "Summer Camp";

  const htmlContent = getAdminEmailShell({
    title: `New ${campName} Registration`,
    preheader: `New paid registration from ${registration.parentGuardianName} ($${formattedTotal} CAD)`,
    badgeText: `${campName} • Paid`,
    badgeBg: "#16a34a",
    contentHtml: `
      <div style="margin-bottom: 24px;">
        <h2 style="margin: 0 0 6px 0; font-size: 20px; font-weight: 700; color: #111827;">
          New ${campName} Registration Confirmed
        </h2>
        <p style="margin: 0; font-size: 13px; color: #6b7280;">
          Payment of <strong>$${formattedTotal} CAD</strong> has been successfully captured via Stripe.
        </p>
      </div>

      <!-- Parent Info Table -->
      <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; margin-bottom: 24px; font-size: 13px;">
        <tr>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #6b7280; width: 140px; font-weight: 600;">Parent / Guardian:</td>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #111827; font-weight: 700;">${registration.parentGuardianName} ${registration.relationToChild ? `(${registration.relationToChild})` : ""}</td>
        </tr>
        <tr>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #6b7280; font-weight: 600;">Email Address:</td>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #111827;">
            <a href="mailto:${registration.email}" style="color: #D32F2F; text-decoration: none; font-weight: 600;">${registration.email}</a>
          </td>
        </tr>
        <tr>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #6b7280; font-weight: 600;">Primary Phone:</td>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #111827; font-weight: 600;">${registration.countryCode} ${registration.contactNumber}</td>
        </tr>
        ${
          registration.secondaryContactNumber
            ? `
        <tr>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #6b7280; font-weight: 600;">Secondary Phone:</td>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #111827;">${registration.secondaryCountryCode || ""} ${registration.secondaryContactNumber}</td>
        </tr>
        `
            : ""
        }
        <tr>
          <td style="padding: 10px 16px; color: #6b7280; font-weight: 600;">Location:</td>
          <td style="padding: 10px 16px; color: #111827;">
            ${[registration.address, registration.city, registration.postalCode, registration.country].filter(Boolean).join(", ") || "N/A"}
          </td>
        </tr>
      </table>

      <!-- Registered Children Table -->
      <h3 style="margin: 0 0 10px 0; font-size: 14px; font-weight: 700; text-transform: uppercase; color: #374151;">
        Registered Athletes (${childrenList.length})
      </h3>
      <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="border-collapse: collapse; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px; margin-bottom: 24px; font-size: 13px;">
        <thead>
          <tr style="background-color: #f3f4f6; color: #4b5563; font-size: 11px; text-transform: uppercase;">
            <th style="padding: 8px 12px; text-align: left;">Athlete Name</th>
            <th style="padding: 8px 12px; text-align: left;">Age / Gender</th>
          </tr>
        </thead>
        <tbody>
          ${childrenRows}
        </tbody>
      </table>

      <!-- Financial Receipt Summary -->
      <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; padding: 16px; margin-bottom: 20px;">
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="font-size: 13px;">
          <tr>
            <td style="padding: 4px 0; color: #6b7280;">Subtotal:</td>
            <td style="padding: 4px 0; text-align: right; color: #111827;">$${Number(registration.subtotal || registration.totalAmount).toFixed(2)} CAD</td>
          </tr>
          ${
            parseFloat(registration.siblingDiscount || 0) > 0
              ? `
          <tr>
            <td style="padding: 4px 0; color: #d97706;">Sibling Discount Applied:</td>
            <td style="padding: 4px 0; text-align: right; color: #d97706;">-$${Number(registration.siblingDiscount).toFixed(2)} CAD</td>
          </tr>
          `
              : ""
          }
          ${
            parseFloat(registration.processingFee || 0) > 0
              ? `
          <tr>
            <td style="padding: 4px 0; color: #6b7280;">Processing Fee:</td>
            <td style="padding: 4px 0; text-align: right; color: #111827;">+$${Number(registration.processingFee).toFixed(2)} CAD</td>
          </tr>
          `
              : ""
          }
          <tr style="border-top: 2px solid #e5e7eb;">
            <td style="padding: 10px 0 0 0; font-size: 16px; font-weight: 800; color: #111827;">Total Paid:</td>
            <td style="padding: 10px 0 0 0; font-size: 18px; font-weight: 800; color: #16a34a; text-align: right;">$${formattedTotal} CAD</td>
          </tr>
        </table>
      </div>

      ${
        registration.message
          ? `
        <div style="background-color: #fffbeb; border: 1px solid #fef3c7; border-radius: 8px; padding: 14px; font-size: 13px; color: #92400e; margin-bottom: 20px;">
          <strong>Parent Notes / Medical:</strong> ${registration.message}
        </div>
      `
          : ""
      }
    `,
    footerNote: `Registration ID: ${registration.registrationId}`,
  });

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": apiKey,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: adminRecipients,
      subject: `New ${campName} Registration - ${registration.parentGuardianName} ($${formattedTotal} CAD)`,
      htmlContent,
    }),
  });

  if (!response.ok) {
    const errorData = await response.text();
    throw new Error(
      `Brevo camp admin email failed: ${response.status} ${errorData}`,
    );
  }

  return await response.json();
}

// Sent to Parent (Receipt & Camp Instructions)
export async function sendCampParentConfirmation(
  registration: CampRegistrationData,
) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "The Wolverines";

  if (!apiKey || !senderEmail) {
    throw new Error("BREVO_API_KEY / BREVO_SENDER_EMAIL is not configured");
  }

  const childrenList = Array.isArray(registration.children)
    ? registration.children
    : typeof registration.children === "string"
      ? JSON.parse(registration.children || "[]")
      : [];

  const childrenRows = buildCampChildrenRows(childrenList);

  const formattedTotal = Number(registration.totalAmount || 0).toFixed(2);
  const campName =
    registration.campType?.toUpperCase() === "WINTER"
      ? "Winter Development Program 2026–2027"
      : "Summer Camp";

  const htmlContent = getUserEmailShell({
    title: `${campName} Registration Confirmed`,
    preheader: `Your ${campName} registration is confirmed! Registration ID: ${registration.registrationId}`,
    badgeText: "Registration Confirmed",
    badgeBg: "#16a34a",
    contentHtml: `
      <div style="margin-bottom: 24px;">
        <h2 style="margin: 0 0 8px 0; font-size: 22px; font-weight: 800; color: #111827;">
          You're In, ${registration.parentGuardianName}! 🎉
        </h2>
        <p style="margin: 0; font-size: 14px; color: #4b5563; line-height: 1.6;">
          Thank you for registering for the <strong>Wolverines ${campName}</strong>. Your payment of <strong>$${formattedTotal} CAD</strong> has been successfully received, and your athlete spot(s) are officially confirmed.
        </p>
      </div>

      <!-- Registration Summary Badge -->
      <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #fdf2f2; border: 1px solid #fecaca; border-radius: 12px; margin-bottom: 24px; padding: 16px;">
        <tr>
          <td>
            <p style="margin: 0; font-size: 11px; text-transform: uppercase; font-weight: 700; color: #b91c1c; letter-spacing: 0.5px;">
              Official Registration Reference ID
            </p>
            <p style="margin: 4px 0 0 0; font-size: 20px; font-weight: 800; font-family: monospace; color: #111827;">
              ${registration.registrationId}
            </p>
          </td>
          <td style="text-align: right;">
            <span style="display: inline-block; background-color: #16a34a; color: #ffffff; font-size: 12px; font-weight: 700; padding: 4px 10px; border-radius: 6px;">
              PAID • $${formattedTotal} CAD
            </span>
          </td>
        </tr>
      </table>

      <!-- Registered Athletes -->
      <h3 style="margin: 0 0 10px 0; font-size: 14px; font-weight: 700; text-transform: uppercase; color: #111827;">
        Registered Athletes (${childrenList.length})
      </h3>
      <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="border-collapse: collapse; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px; margin-bottom: 20px; font-size: 13px;">
        <thead>
          <tr style="background-color: #f9fafb; color: #6b7280; font-size: 11px; text-transform: uppercase;">
            <th style="padding: 8px 12px; text-align: left;">Athlete Name</th>
            <th style="padding: 8px 12px; text-align: left;">Age / Fee</th>
          </tr>
        </thead>
        <tbody>
          ${childrenRows}
        </tbody>
      </table>

      <!-- Payment Breakdown -->
      <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; padding: 16px; margin-bottom: 24px;">
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="font-size: 13px;">
          <tr>
            <td style="padding: 4px 0; color: #6b7280;">Subtotal:</td>
            <td style="padding: 4px 0; text-align: right; color: #111827;">$${Number(registration.subtotal || registration.totalAmount).toFixed(2)} CAD</td>
          </tr>
          ${
            parseFloat(registration.siblingDiscount || 0) > 0
              ? `
          <tr>
            <td style="padding: 4px 0; color: #d97706;">Sibling Discount Applied:</td>
            <td style="padding: 4px 0; text-align: right; color: #d97706;">-$${Number(registration.siblingDiscount).toFixed(2)} CAD</td>
          </tr>
          `
              : ""
          }
          ${
            parseFloat(registration.processingFee || 0) > 0
              ? `
          <tr>
            <td style="padding: 4px 0; color: #6b7280;">Processing Fee (3%):</td>
            <td style="padding: 4px 0; text-align: right; color: #111827;">+$${Number(registration.processingFee).toFixed(2)} CAD</td>
          </tr>
          `
              : ""
          }
          <tr style="border-top: 2px solid #e5e7eb;">
            <td style="padding: 10px 0 0 0; font-size: 15px; font-weight: 800; color: #111827;">Total Paid:</td>
            <td style="padding: 10px 0 0 0; font-size: 16px; font-weight: 800; color: #16a34a; text-align: right;">$${formattedTotal} CAD</td>
          </tr>
        </table>
      </div>

      <!-- What to Bring / Preparation Box -->
      <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
        <h3 style="margin: 0 0 10px 0; font-size: 14px; font-weight: 700; color: #111827;">
          🎒 What to Bring to Camp:
        </h3>
        <ul style="margin: 0; padding-left: 20px; font-size: 13px; color: #4b5563; line-height: 1.6;">
          <li>Mouthguard &amp; Shin Guards (Mandatory for safety)</li>
          <li>Field hockey stick &amp; turf shoes / runners</li>
          <li>Refillable water bottle with athlete name</li>
          <li>Weather-appropriate athletic clothing &amp; sunscreen</li>
        </ul>
      </div>

      <p style="margin: 0 0 16px 0; font-size: 13px; color: #4b5563; line-height: 1.6;">
        Our coaching staff will send detailed schedules, turf location guidelines, and coach introductions one week prior to camp start.
      </p>

      <div style="text-align: center; margin-top: 24px;">
        <p style="margin: 0; font-size: 13px; color: #6b7280;">
          See you on the turf!<br />
          <strong style="color: #111827;">The Wolverines Field Hockey Club</strong>
        </p>
      </div>
    `,
    footerNote: `Receipt generated for ${registration.email}`,
  });

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": apiKey,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [
        { email: registration.email, name: registration.parentGuardianName },
      ],
      subject: `${campName} Registration Confirmed - The Wolverines (ID: ${registration.registrationId})`,
      htmlContent,
    }),
  });

  if (!response.ok) {
    const errorData = await response.text();
    throw new Error(
      `Brevo camp parent confirmation email failed: ${response.status} ${errorData}`,
    );
  }

  return await response.json();
}

// ----------------------------------------------------------------------
// 3. Donations (Donor Thank You & Admin Alert)
// ----------------------------------------------------------------------

export async function sendDonationThankYou({
  donorName,
  email,
  amount,
  currency = "CAD",
  acknowledgement = "ACKNOWLEDGE",
}: DonationData) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "The Wolverines";

  if (!apiKey || !senderEmail) {
    throw new Error("Brevo email configuration is missing");
  }

  const formattedAmount = Number(amount || 0).toFixed(2);

  const htmlContent = getUserEmailShell({
    title: "Thank You for Supporting The Wolverines",
    preheader: `Thank you for your generous gift of ${currency.toUpperCase()} $${formattedAmount}`,
    badgeText: "Official Donation Receipt",
    badgeBg: "#B50016",
    contentHtml: `
      <div style="margin-bottom: 24px;">
        <h2 style="margin: 0 0 8px 0; font-size: 22px; font-weight: 800; color: #111827;">
          Thank You, ${donorName}! ❤️
        </h2>
        <p style="margin: 0; font-size: 14px; color: #4b5563; line-height: 1.6;">
          On behalf of the players, coaches, and families of <strong>The Wolverines Field Hockey Club</strong>, we want to express our deepest gratitude for your generous donation.
        </p>
      </div>

      <!-- Receipt Card -->
      <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #fdf2f2; border: 1px solid #fecaca; border-radius: 12px; margin-bottom: 24px; padding: 20px;">
        <tr>
          <td>
            <p style="margin: 0; font-size: 11px; text-transform: uppercase; font-weight: 700; color: #b91c1c; letter-spacing: 0.5px;">
              Contribution Amount
            </p>
            <p style="margin: 4px 0 0 0; font-size: 26px; font-weight: 800; color: #111827;">
              ${currency.toUpperCase()} $${formattedAmount}
            </p>
          </td>
          <td style="text-align: right;">
            <span style="display: inline-block; background-color: #16a34a; color: #ffffff; font-size: 11px; font-weight: 700; text-transform: uppercase; padding: 4px 10px; border-radius: 6px;">
              Status: Completed
            </span>
          </td>
        </tr>
      </table>

      <!-- Impact Details -->
      <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
        <h3 style="margin: 0 0 10px 0; font-size: 14px; font-weight: 700; color: #111827;">
          Your Impact on Our Athletes:
        </h3>
        <p style="margin: 0; font-size: 13px; color: #4b5563; line-height: 1.6;">
          Your contribution directly funds subsidized youth training programs, field equipment, tournament travel assistance, and community clinics in Abbotsford and the Fraser Valley.
        </p>
      </div>

      <div style="text-align: center; margin-top: 24px;">
        <p style="margin: 0; font-size: 13px; color: #6b7280;">
          With sincere appreciation,<br />
          <strong style="color: #111827;">The Wolverines Field Hockey Club Board of Directors</strong>
        </p>
      </div>
    `,
    footerNote: `Official Receipt for ${email} • ${new Date().toLocaleDateString("en-CA")}`,
  });

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email, name: donorName }],
      subject: `Thank You for Your Donation to The Wolverines (${currency.toUpperCase()} $${formattedAmount})`,
      htmlContent,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Donation email failed: ${errorText}`);
  }
}

export async function sendDonationAdminNotification({
  donorName,
  email,
  countryCode = "+1",
  contactNumber = "",
  amount,
  currency = "CAD",
  acknowledgement = "ACKNOWLEDGE",
}: DonationData) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const adminRecipients = getAdminNotificationRecipients();
  const senderName = process.env.BREVO_SENDER_NAME || "The Wolverines";

  if (!apiKey || !senderEmail || adminRecipients.length === 0) {
    throw new Error("Brevo email configuration is missing");
  }

  const formattedAmount = Number(amount || 0).toFixed(2);

  const htmlContent = getAdminEmailShell({
    title: "New Donation Received",
    preheader: `New donation of ${currency.toUpperCase()} $${formattedAmount} from ${donorName}`,
    badgeText: "Donation Received",
    badgeBg: "#16a34a",
    contentHtml: `
      <div style="margin-bottom: 24px;">
        <h2 style="margin: 0 0 6px 0; font-size: 20px; font-weight: 700; color: #111827;">
          New Donation of ${currency.toUpperCase()} $${formattedAmount}
        </h2>
        <p style="margin: 0; font-size: 13px; color: #6b7280;">
          A new donation has been received and processed via Stripe.
        </p>
      </div>

      <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; margin-bottom: 24px; font-size: 13px;">
        <tr>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #6b7280; width: 140px; font-weight: 600;">Donor Name:</td>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #111827; font-weight: 700;">${donorName}</td>
        </tr>
        <tr>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #6b7280; font-weight: 600;">Email Address:</td>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #111827;">
            <a href="mailto:${email}" style="color: #D32F2F; text-decoration: none; font-weight: 600;">${email}</a>
          </td>
        </tr>
        <tr>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #6b7280; font-weight: 600;">Contact Phone:</td>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #111827;">${countryCode} ${contactNumber || "N/A"}</td>
        </tr>
        <tr>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #6b7280; font-weight: 600;">Recognition:</td>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #111827; font-weight: 600;">${acknowledgement === "ANONYMOUS" ? "Anonymous Donor" : "Public Acknowledgment"}</td>
        </tr>
        <tr>
          <td style="padding: 12px 16px; color: #16a34a; font-weight: 800; font-size: 16px;">Total Amount:</td>
          <td style="padding: 12px 16px; color: #16a34a; font-weight: 800; font-size: 18px;">${currency.toUpperCase()} $${formattedAmount}</td>
        </tr>
      </table>
    `,
  });

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: adminRecipients,
      subject: `New Donation Received: $${formattedAmount} CAD - ${donorName}`,
      htmlContent,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Donation admin email failed: ${errorText}`);
  }
}

// ----------------------------------------------------------------------
// 4. Join Our Club Applications
// ----------------------------------------------------------------------

export async function sendJoinOurClubAdminNotification(
  joinOurClub: JoinOurClubData,
) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const adminRecipients = getAdminNotificationRecipients();
  const senderName = process.env.BREVO_SENDER_NAME || "The Wolverines";

  if (!apiKey || !senderEmail || adminRecipients.length === 0) {
    throw new Error("Brevo email configuration is missing");
  }

  const formattedDob = joinOurClub.dateOfBirth
    ? new Date(joinOurClub.dateOfBirth).toLocaleDateString("en-CA")
    : "N/A";

  const htmlContent = getAdminEmailShell({
    title: "New Join Our Club Request",
    preheader: `New player application for ${joinOurClub.childName} (Parent: ${joinOurClub.parentGuardianName})`,
    badgeText: "Club Application",
    badgeBg: "#D32F2F",
    contentHtml: `
      <div style="margin-bottom: 24px;">
        <h2 style="margin: 0 0 6px 0; font-size: 20px; font-weight: 700; color: #111827;">
          New Player Join Request
        </h2>
        <p style="margin: 0; font-size: 13px; color: #6b7280;">
          A new athlete membership application has been submitted.
        </p>
      </div>

      <!-- Athlete Info -->
      <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; margin-bottom: 24px; font-size: 13px;">
        <tr>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #6b7280; width: 140px; font-weight: 600;">Athlete Name:</td>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #111827; font-weight: 700;">${joinOurClub.childName}</td>
        </tr>
        <tr>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #6b7280; font-weight: 600;">Date of Birth / Gender:</td>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #111827;">${formattedDob} (${joinOurClub.gender || "N/A"})</td>
        </tr>
        <tr>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #6b7280; font-weight: 600;">Parent / Guardian:</td>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #111827; font-weight: 700;">${joinOurClub.parentGuardianName} ${joinOurClub.relationToChild ? `(${joinOurClub.relationToChild})` : ""}</td>
        </tr>
        <tr>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #6b7280; font-weight: 600;">Email Address:</td>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #111827;">
            <a href="mailto:${joinOurClub.email}" style="color: #D32F2F; text-decoration: none; font-weight: 600;">${joinOurClub.email}</a>
          </td>
        </tr>
        <tr>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #6b7280; font-weight: 600;">Primary Contact:</td>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #111827; font-weight: 600;">${joinOurClub.countryCode} ${joinOurClub.contactNumber}</td>
        </tr>
        ${
          joinOurClub.secondaryContactNumber
            ? `
        <tr>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #6b7280; font-weight: 600;">Secondary Contact:</td>
          <td style="padding: 10px 16px; border-bottom: 1px solid #e5e7eb; color: #111827;">${joinOurClub.secondaryCountryCode || ""} ${joinOurClub.secondaryContactNumber}</td>
        </tr>
        `
            : ""
        }
        <tr>
          <td style="padding: 10px 16px; color: #6b7280; font-weight: 600;">Location:</td>
          <td style="padding: 10px 16px; color: #111827;">
            ${[joinOurClub.address, joinOurClub.city, joinOurClub.postalCode, joinOurClub.country].filter(Boolean).join(", ") || "N/A"}
          </td>
        </tr>
      </table>

      <!-- Message -->
      <h3 style="margin: 0 0 10px 0; font-size: 14px; font-weight: 700; text-transform: uppercase; color: #374151;">
        Applicant Background &amp; Notes
      </h3>
      <div style="background-color: #fdf2f2; border-left: 4px solid #D32F2F; border-radius: 0 8px 8px 0; padding: 16px; font-size: 14px; color: #1f2937; line-height: 1.6; white-space: pre-wrap;">${joinOurClub.message || "No notes provided."}</div>
    `,
    footerNote: joinOurClub.id ? `Applicant ID: ${joinOurClub.id}` : undefined,
  });

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: adminRecipients,
      subject: `New Join Our Club Request: ${joinOurClub.childName} (Parent: ${joinOurClub.parentGuardianName})`,
      htmlContent,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Join Our Club email failed: ${errorText}`);
  }
}

// ----------------------------------------------------------------------
// 5. Dynamic Marketing & Bulk Broadcast Emails
// ----------------------------------------------------------------------

export async function sendDynamicEmail({
  recipients,
  subject,
  htmlContent,
}: {
  recipients: string[];
  subject: string;
  htmlContent: string;
}) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "The Wolverines";

  if (!apiKey || !senderEmail) {
    throw new Error("Brevo email configuration is missing");
  }

  let sentCount = 0;
  const failedRecipients: string[] = [];

  // Wrap user custom content inside brand shell if not already full HTML document
  const finalHtml = htmlContent.includes("<!DOCTYPE html")
    ? htmlContent
    : getUserEmailShell({
        title: subject,
        contentHtml: htmlContent,
      });

  for (const email of recipients) {
    try {
      const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-key": apiKey,
        },
        body: JSON.stringify({
          sender: { name: senderName, email: senderEmail },
          to: [{ email }],
          subject,
          htmlContent: finalHtml,
        }),
      });

      const responseText = await response.text();

      if (!response.ok) {
        console.error(`Failed to send email to ${email}:`, responseText);
        failedRecipients.push(email);
        continue;
      }

      sentCount++;
    } catch (error) {
      console.error(`Error sending email to ${email}:`, error);
      failedRecipients.push(email);
    }
  }

  return {
    sentCount,
    failedRecipients,
  };
}

// ----------------------------------------------------------------------
// 6. Password Reset OTP Verification Email
// ----------------------------------------------------------------------

export async function sendPasswordResetOtpEmail({
  email,
  name,
  otp,
}: {
  email: string;
  name?: string;
  otp: string;
}) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "The Wolverines";

  if (!apiKey || !senderEmail) {
    throw new Error("Brevo email configuration is missing");
  }

  const htmlContent = getUserEmailShell({
    title: "Password Reset Verification Code",
    preheader: `Your verification code is ${otp}. Valid for 10 minutes.`,
    badgeText: "Password Reset",
    badgeBg: "#D9001B",
    contentHtml: `
      <div style="margin-bottom: 24px;">
        <h2 style="margin: 0 0 8px 0; font-size: 20px; font-weight: 700; color: #111827;">
          Hello ${name || "there"},
        </h2>
        <p style="margin: 0; font-size: 14px; color: #4b5563; line-height: 1.6;">
          We received a request to reset the password for your <strong>The Wolverines</strong> account. Please use the 6-digit verification code below to proceed:
        </p>
      </div>

      <div style="background-color: #f9fafb; border: 2px dashed #D9001B; border-radius: 12px; padding: 28px 20px; text-align: center; margin: 28px 0;">
        <p style="margin: 0 0 10px 0; font-size: 11px; font-weight: 700; color: #6b7280; text-transform: uppercase; letter-spacing: 1.2px;">
          Your 6-Digit Verification Code
        </p>
        <div style="font-size: 38px; font-weight: 900; letter-spacing: 10px; color: #111827; font-family: 'Courier New', Courier, monospace; margin: 4px 0 10px 0;">
          ${otp}
        </div>
        <p style="margin: 0; font-size: 12px; color: #dc2626; font-weight: 600;">
          This code is valid for 10 minutes only.
        </p>
      </div>

      <div style="background-color: #fffbeb; border: 1px solid #fef3c7; border-radius: 8px; padding: 14px 16px; margin-bottom: 20px;">
        <p style="margin: 0; font-size: 13px; color: #92400e; line-height: 1.5;">
          <strong>Security Notice:</strong> If you did not request a password reset, please disregard this email. Your password will remain secure and unchanged. Never share this code with anyone.
        </p>
      </div>
    `,
  });

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email, name: name || "User" }],
      subject: `Your Password Reset Verification Code: ${otp}`,
      htmlContent,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Password reset OTP email failed: ${errorText}`);
  }

  return await response.json();
}

/**
 * Sent to an administrator when their account is suspended / blocked by a Super Admin.
 */
export async function sendUserBlockedNotification({
  name,
  email,
}: {
  name: string;
  email: string;
}) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "The Wolverines";

  if (!apiKey || !senderEmail || !email) {
    console.warn("Skipping sendUserBlockedNotification: missing API key, sender or recipient email.");
    return;
  }

  const htmlContent = getUserEmailShell({
    title: "Account Suspended - The Wolverines Admin Portal",
    preheader: "Notice: Your administrative access has been suspended.",
    badgeText: "Account Suspended",
    badgeBg: "#dc2626",
    contentHtml: `
      <div style="margin-bottom: 24px;">
        <h2 style="margin: 0 0 8px 0; font-size: 20px; font-weight: 700; color: #111827;">
          Hello ${name || "Administrator"},
        </h2>
        <p style="margin: 0; font-size: 14px; color: #4b5563; line-height: 1.6;">
          This is an official notice to inform you that your access to <strong>The Wolverines Admin Portal</strong> has been suspended by a Super Administrator.
        </p>
      </div>

      <div style="background-color: #fef2f2; border: 1px solid #fecaca; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
        <h3 style="margin: 0 0 10px 0; font-size: 14px; font-weight: 700; color: #991b1b; text-transform: uppercase;">
          Account Status: Blocked
        </h3>
        <p style="margin: 0 0 8px 0; font-size: 13px; color: #7f1d1d; line-height: 1.5;">
          • You will not be able to log in to the admin portal.<br />
          • Any active management sessions have been terminated.
        </p>
        <p style="margin: 0; font-size: 12px; color: #991b1b;">
          Associated Email: <strong>${email}</strong>
        </p>
      </div>

      <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; padding: 18px; margin-bottom: 24px;">
        <h4 style="margin: 0 0 8px 0; font-size: 13px; font-weight: 700; color: #111827;">
          Need Assistance?
        </h4>
        <p style="margin: 0; font-size: 13px; color: #4b5563; line-height: 1.5;">
          If you believe this action was taken in error or if you require clarification regarding your account status, please contact your organization's Super Administrator.
        </p>
      </div>

      <div style="text-align: center; margin-top: 24px;">
        <p style="margin: 0; font-size: 13px; color: #6b7280;">
          The Wolverines Field Hockey Club Administration
        </p>
      </div>
    `,
  });

  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email, name: name || "Administrator" }],
        subject: "Account Suspended Notice - The Wolverines Admin Portal",
        htmlContent,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("sendUserBlockedNotification failed:", errorText);
    }
  } catch (err) {
    console.error("sendUserBlockedNotification error:", err);
  }
}

/**
 * Sent to an administrator when their account is unblocked / restored by a Super Admin.
 */
export async function sendUserUnblockedNotification({
  name,
  email,
}: {
  name: string;
  email: string;
}) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "The Wolverines";
  const siteUrl = process.env.LIVE_URL || "https://demo.thewolverines.ca";

  if (!apiKey || !senderEmail || !email) {
    console.warn("Skipping sendUserUnblockedNotification: missing API key, sender or recipient email.");
    return;
  }

  const loginUrl = `${siteUrl.replace(/\/$/, "")}/admin/login`;

  const htmlContent = getUserEmailShell({
    title: "Account Restored - The Wolverines Admin Portal",
    preheader: "Your administrative access has been restored.",
    badgeText: "Account Active",
    badgeBg: "#16a34a",
    contentHtml: `
      <div style="margin-bottom: 24px;">
        <h2 style="margin: 0 0 8px 0; font-size: 20px; font-weight: 700; color: #111827;">
          Hello ${name || "Administrator"},
        </h2>
        <p style="margin: 0; font-size: 14px; color: #4b5563; line-height: 1.6;">
          Good news! Your administrative account for <strong>The Wolverines Admin Portal</strong> has been unblocked and restored by a Super Administrator.
        </p>
      </div>

      <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
        <h3 style="margin: 0 0 8px 0; font-size: 14px; font-weight: 700; color: #166534; text-transform: uppercase;">
          Account Status: Active
        </h3>
        <p style="margin: 0; font-size: 13px; color: #15803d; line-height: 1.5;">
          Your login credentials have been re-enabled and full access to your assigned administrative features is now restored.
        </p>
      </div>

      <div style="text-align: center; margin: 28px 0;">
        <a
          href="${loginUrl}"
          style="display: inline-block; padding: 12px 28px; background-color: #D32F2F; color: #ffffff; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 14px; letter-spacing: 0.5px;"
        >
          Sign In to Admin Portal &rarr;
        </a>
      </div>

      <div style="text-align: center; margin-top: 24px;">
        <p style="margin: 0; font-size: 13px; color: #6b7280;">
          The Wolverines Field Hockey Club Administration
        </p>
      </div>
    `,
  });

  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email, name: name || "Administrator" }],
        subject: "Account Restored - The Wolverines Admin Portal",
        htmlContent,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("sendUserUnblockedNotification failed:", errorText);
    }
  } catch (err) {
    console.error("sendUserUnblockedNotification error:", err);
  }
}
