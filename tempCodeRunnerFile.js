require('dotenv').config();

const express = require('express');
const path = require('path');
const { Telegraf } = require('telegraf');

const requiredEnvironment = ['TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID'];
const missingEnvironment = requiredEnvironment.filter((name) => !process.env[name]);

if (missingEnvironment.length > 0) {
  console.error(`Не заданы переменные окружения: ${missingEnvironment.join(', ')}`);
  process.exit(1);
}

const app = express();
const bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN);
const port = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname)));

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#039;'
}[character]));

app.post('/api/bookings', async (request, response) => {
  const { name, phone, date, time } = request.body || {};
  const values = [name, phone, date, time].map((value) => String(value || '').trim());

  if (values.some((value) => !value)) {
    return response.status(400).json({ error: 'Заполните все поля.' });
  }

  const [bookingName, bookingPhone, bookingDate, bookingTime] = values;
  if (bookingName.length > 100 || bookingPhone.length > 40 || bookingDate.length > 30 || bookingTime.length > 20) {
    return response.status(400).json({ error: 'Проверьте данные формы.' });
  }

  const telegramText = [
    '<b>Новая бронь в Kettle &amp; Bloom</b>',
    '',
    `<b>Имя:</b> ${escapeHtml(bookingName)}`,
    `<b>Телефон:</b> ${escapeHtml(bookingPhone)}`,
    `<b>Дата:</b> ${escapeHtml(bookingDate)}`,
    `<b>Время:</b> ${escapeHtml(bookingTime)}`
  ].join('\n');

  try {
    await bot.telegram.sendMessage(process.env.TELEGRAM_CHAT_ID, telegramText, { parse_mode: 'HTML' });
    return response.json({ success: true });
  } catch (error) {
    console.error('Ошибка отправки сообщения в Telegram:', error.message);
    return response.status(502).json({ error: 'Не удалось отправить заявку.' });
  }
});

app.listen(port, () => {
  console.log(`Сервер запущен: http://localhost:${port}`);
});