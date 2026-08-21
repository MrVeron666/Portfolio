const escapeHtml = (value) => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const jsonResponse = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body)
});

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { error: 'Method not allowed' });
  }

  let data;
  try {
    data = JSON.parse(event.body || '{}');
  } catch (error) {
    return jsonResponse(400, { error: 'Invalid JSON' });
  }

  const name = String(data.name || '').trim();
  const phone = String(data.phone || '').trim();
  const date = String(data.date || '').trim();
  const time = String(data.time || '').trim();

  if (!name || !phone || !date || !time) {
    return jsonResponse(400, { error: 'Заполните все поля.' });
  }
  if (name.length > 100 || phone.length > 25 || date.length > 30 || time.length > 20) {
    return jsonResponse(400, { error: 'Некорректная длина данных.' });
  }
  if (!/^[+\d][\d\s()\-]{7,24}$/.test(phone)) {
    return jsonResponse(400, { error: 'Проверьте номер телефона.' });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.error('Telegram environment variables are not configured');
    return jsonResponse(500, { error: 'Сервис временно недоступен.' });
  }

  const telegramText = [
    '<b>Новая бронь в Kettle &amp; Bloom</b>',
    '',
    `<b>Имя:</b> ${escapeHtml(name)}`,
    `<b>Телефон:</b> ${escapeHtml(phone)}`,
    `<b>Дата:</b> ${escapeHtml(date)}`,
    `<b>Время:</b> ${escapeHtml(time)}`
  ].join('\n');

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: telegramText,
        parse_mode: 'HTML'
      })
    });
    const result = await response.json();
    if (!response.ok || !result.ok) {
      console.error('Telegram API error:', result);
      return jsonResponse(502, { error: 'Telegram API error' });
    }

    return jsonResponse(200, { ok: true });
  } catch (error) {
    console.error('Telegram request failed:', error);
    return jsonResponse(502, { error: 'Не удалось отправить бронь.' });
  }
};
