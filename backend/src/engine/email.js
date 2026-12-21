import { Resend } from 'resend';

export async function sendReportEmail({ to, reportUrl, savings }) {
  const resend = new Resend(process.env.RESEND_API_KEY);

  const { data, error } = await resend.emails.send({
    from: 'LLM Cost Optimizer <onboarding@resend.dev>',
    to: [to],
    subject: `Your LLM savings report — ${savings}/year`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px;">
        <h2>Your LLM savings report</h2>
        <p>You could save <strong>${savings}/year</strong> on your LLM API costs.</p>
        <p><a href="${reportUrl}" style="display:inline-block;padding:10px 20px;background:#18181b;color:#fff;text-decoration:none;border-radius:6px;">View your report</a></p>
        <p style="color:#71717a;font-size:12px;">This link is shareable. No login required.</p>
      </div>
    `,
  });

  if (error) {
    console.error('Email send failed:', error.message);
    return { ok: false, error: error.message };
  }
  return { ok: true, id: data.id };
}