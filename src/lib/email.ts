import { Resend } from 'resend';

const resendApiKey = process.env.RESEND_API_KEY;
const resend = resendApiKey ? new Resend(resendApiKey) : null;

interface SelectionNotificationParams {
  toEmail: string;
  photographerName: string;
  galleryTitle: string;
  clientName: string;
  clientEmail?: string | null;
  photoCount: number;
  notes?: string | null;
  adminSelectionUrl: string;
}

export async function sendSelectionNotificationEmail(params: SelectionNotificationParams) {
  if (!resend) {
    console.log('[Email Mock] RESEND_API_KEY не задан. Письмо в консоль:', {
      to: params.toEmail,
      subject: `Новый выбор фото: ${params.galleryTitle} (${params.photoCount} шт.)`,
      details: params,
    });
    return { success: true, mocked: true };
  }

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #0f172a; margin-top: 0;">Клиент отправил выборку фотографий!</h2>
      <p style="color: #475569; font-size: 16px; line-height: 1.5;">
        Привет, <strong>${params.photographerName}</strong>! В галерее <strong>«${params.galleryTitle}»</strong> клиент завершил выбор снимков.
      </p>
      <div style="background-color: #f8fafc; padding: 16px; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 4px 0; color: #334155;"><strong>Клиент:</strong> ${params.clientName} ${params.clientEmail ? `(${params.clientEmail})` : ''}</p>
        <p style="margin: 4px 0; color: #334155;"><strong>Отобрано кадров:</strong> ${params.photoCount} шт.</p>
        ${params.notes ? `<p style="margin: 4px 0; color: #334155;"><strong>Комментарий:</strong> ${params.notes}</p>` : ''}
      </div>
      <div style="text-align: center; margin-top: 28px;">
        <a href="${params.adminSelectionUrl}" style="background-color: #0284c7; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
          Открыть выборку и экспортировать в Lightroom
        </a>
      </div>
    </div>
  `;

  try {
    const data = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'Pixora <notifications@pixora.app>',
      to: params.toEmail,
      subject: `[Pixora] Новый выбор фото: ${params.galleryTitle} (${params.photoCount} шт.)`,
      html,
    });
    return { success: true, data };
  } catch (error) {
    console.error('Ошибка отправки email через Resend:', error);
    return { success: false, error };
  }
}
