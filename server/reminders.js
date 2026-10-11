// Mengirim pengingat card yang jamnya sudah tiba: notifikasi lonceng dan/atau email.
// Card ditandai reminded_at dulu dalam satu query, jadi pemanggilan bersamaan (cron + buka lonceng) tidak mengirim dua kali.

const when = (v) =>
  new Date(v).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) + ' WIB';

const escape = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// Email lewat Resend (https://resend.com). Tanpa RESEND_API_KEY email dilewati.
export async function sendEmail({ to, subject, html }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: process.env.EMAIL_FROM || 'Taskify <onboarding@resend.dev>', to, subject, html }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
  return true;
}

export function reminderEmail(r, appUrl) {
  const link = `${appUrl}/boards/${r.board_id}`;
  return {
    to: r.email,
    subject: `Pengingat: ${r.title}`,
    html: `<p>Halo ${escape(r.name)},</p>
<p>Ini pengingat untuk card <b>${escape(r.title)}</b> di board <b>${escape(r.board_name)}</b>.</p>
${r.due_at ? `<p>Tenggat: ${when(r.due_at)}</p>` : ''}
<p><a href="${link}">Buka di Taskify</a></p>`,
  };
}

// userId opsional: hanya pengingat milik user itu (dipakai saat lonceng dibuka).
export async function runReminders(db, { userId = null, now = new Date(), send = sendEmail } = {}) {
  const due = (await db.query(
    `with due as (
       update cards c set reminded_at = $1 from lists l, boards b
       where l.id = c.list_id and b.id = l.board_id and c.remind_at <= $1 and c.reminded_at is null
         and ($2::bigint is null or b.user_id = $2)
       returning c.id, c.title, c.due_at, c.remind_bell, c.remind_email, b.id as board_id, b.name as board_name, b.user_id
     )
     select due.*, u.name, u.email, u.is_demo, u.notify_email from due join users u on u.id = due.user_id`,
    [now, userId],
  )).rows;

  const appUrl = (process.env.APP_URL || 'https://ezaefrizal-taskify.vercel.app').replace(/\/$/, '');
  let bell = 0;
  let email = 0;
  for (const r of due) {
    if (r.remind_bell) {
      const msg = `Pengingat: "${r.title}"` + (r.due_at ? ` · tenggat ${when(r.due_at)}` : '');
      await db.query('insert into notifications (user_id, card_id, message) values ($1, $2, $3)', [r.user_id, r.id, msg]);
      bell++;
    }
    if (r.remind_email && r.notify_email && !r.is_demo) {
      try {
        if (await send(reminderEmail(r, appUrl))) email++;
      } catch (e) {
        console.error('email pengingat gagal', r.id, e.message);
      }
    }
  }
  return { due: due.length, bell, email };
}
