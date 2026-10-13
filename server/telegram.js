// Bot Telegram Taskify. Cukup TELEGRAM_BOT_TOKEN di environment; webhook dan nama bot diatur otomatis.
import { createHmac } from 'node:crypto';

export const botToken = () => process.env.TELEGRAM_BOT_TOKEN || '';

async function call(method, body) {
  const res = await fetch(`https://api.telegram.org/bot${botToken()}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!data.ok) throw new Error(`Telegram ${method}: ${data.description || res.status}`);
  return data.result;
}

// Rahasia webhook diturunkan dari JWT_SECRET supaya tidak perlu env tambahan.
export const webhookSecret = () => createHmac('sha256', process.env.JWT_SECRET || '').update('telegram-webhook').digest('hex');

let username;
// Dipanggil saat pengguna menekan "Hubungkan Telegram": pastikan webhook terpasang dan ambil nama bot.
export async function ensureBot(appUrl) {
  if (!username) {
    await call('setWebhook', { url: `${appUrl}/api/telegram/webhook`, secret_token: webhookSecret(), allowed_updates: ['message'] });
    username = (await call('getMe', {})).username;
  }
  return username;
}

export const sendTelegram = (chatId, text) => call('sendMessage', { chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: true });
