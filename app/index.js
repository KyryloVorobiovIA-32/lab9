const { Telegraf } = require('telegraf');
const http = require('http');
const client = require('prom-client');

// 1. Налаштовуємо збір метрик
const register = new client.Registry();
client.collectDefaultMetrics({ register });


const commandsCounter = new client.Counter({
    name: 'bot_commands_total',
    help: 'Кількість команд отриманих ботом',
    labelNames: ['command']
});
register.registerMetric(commandsCounter);

const bot = new Telegraf('8505707736:AAEqODXjh4EkMGih91Iomwc3O-HmYfF-pvQ');

bot.start((ctx) => {
    console.log('Отримано команду start');
    commandsCounter.inc({ command: 'start' });
    ctx.reply('Метрику враховано!');
});

bot.help((ctx) => {
    commandsCounter.inc({ command: 'help' });
    ctx.reply('Ця дія відобразиться на графіку в Grafana.');
});


bot.on('message', (ctx) => {
    console.log('Отримано якесь повідомлення від користувача!');
    commandsCounter.inc({ command: 'any_message' });
    ctx.reply('Я тебе почув! Метрику збільшено.');
});


http.createServer(async (req, res) => {
    if (req.url === '/metrics') {
        res.setHeader('Content-Type', register.contentType);
        res.end(await register.metrics());
    }
}).listen(9091);


bot.launch({ dropPendingUpdates: true });
console.log('Бот та метрики запущені на порті 9091');

bot.catch((err) => {
    console.error('Помилка бота:', err);
});