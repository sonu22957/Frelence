interface InquiryEmailPayload {
  name: string;
  email: string;
  phone: string;
  companyName?: string;
  projectType: string;
  description: string;
  budget?: string;
  deadline?: string;
}

/**
 * Sends an optional notification email via Resend when RESEND_API_KEY and
 * ADMIN_NOTIFICATION_EMAIL are configured; otherwise logs a non-blocking notice.
 */
export async function sendInquiryNotification(
  inquiry: InquiryEmailPayload
): Promise<{ sent: boolean; reason?: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const toEmail = process.env.ADMIN_NOTIFICATION_EMAIL?.trim();
  const fromEmail =
    process.env.EMAIL_FROM?.trim() || "MyFrelence <onboarding@resend.dev>";

  if (!apiKey || !toEmail) {
    console.info(
      `New inquiry received from ${inquiry.name} (${inquiry.email}) - email notification skipped (RESEND_API_KEY / ADMIN_NOTIFICATION_EMAIL not set).`
    );
    return { sent: false, reason: "Email configuration not set" };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: inquiry.email,
        subject: `New Inquiry: ${inquiry.projectType} from ${inquiry.name}`,
        text: [
          `Name: ${inquiry.name}`,
          `Email: ${inquiry.email}`,
          `Phone: ${inquiry.phone}`,
          `Company: ${inquiry.companyName || "N/A"}`,
          `Project Type: ${inquiry.projectType}`,
          `Budget: ${inquiry.budget || "Not specified"}`,
          `Deadline: ${inquiry.deadline || "Flexible"}`,
          "",
          "Description:",
          inquiry.description,
        ].join("\n"),
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Resend email API error:", errorText);
      return { sent: false, reason: "Email provider returned an error" };
    }

    return { sent: true };
  } catch (error) {
    console.error("Failed to send inquiry notification email:", error);
    return { sent: false, reason: "Network error sending email" };
  }
}
