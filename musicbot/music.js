const TelegramBot = require("node-telegram-bot-api");
const { spawn } = require("child_process");
const { unlinkSync } = require("fs");

const bot = new TelegramBot("7175764682:AAERbhQCcXxVGzLxv9tczPD6qq9af35oIqA", { polling: true });

// Función para descargar y mostrar logs
const downloadAudio = (url, outputPath) => {
    return new Promise((resolve, reject) => {
        const startTime = Date.now();
        const ytdlp = spawn("yt-dlp", [
        "-x", // Extraer audio
        "--audio-format", "mp3", // Formato MP3
        "--audio-quality", "0", // Máxima calidad
        "--concurrent-fragments", "5", // Descarga paralela
        "-o", outputPath, // Ruta de salida
        url,
    ]);

    // Logs en tiempo real
    ytdlp.stdout.on("data", (data) => {
        console.log(`[YT-DLP] ${data.toString().trim()}`);
    });

    ytdlp.stderr.on("data", (data) => {
        console.error(`[ERROR] ${data.toString().trim()}`);
    });

    ytdlp.on("close", (code) => {
        const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
        if (code === 0) {
            console.log(`✅ Descarga completada en ${elapsed}s`);
            resolve();
        } else {
            console.error(`❌ Fallo en ${elapsed}s (Código: ${code})`);
            reject();
        }
        });
    });
};

// Manejador de mensajes
bot.on("message", async (msg) => {
    const chatId = msg.chat.id;
    const url = msg.text;

    try {
        console.log(`\n--- Nuevo pedido de ${msg.from.username} ---`);
        console.log(`🔗 Enlace recibido: ${url}`);

        const outputPath = `./audio_${Date.now()}.mp3`;

        // Paso 1: Descargar audio
        console.log("⬇️ Iniciando descarga...");
        await downloadAudio(url, outputPath);

        // Paso 2: Enviar a Telegram
        console.log("📤 Enviando audio...");
        await bot.sendAudio(chatId, outputPath);
        console.log("✔️ Audio enviado.");

        // Paso 3: Limpiar archivo
        unlinkSync(outputPath);
        console.log("🗑️ Archivo temporal eliminado.");

    } catch (error) {
        console.error("🔥 Error crítico:", error.message);
        await bot.sendMessage(chatId, "❌ Error al procesar tu pedido.");
    }
});

console.log("🚀 Bot en línea. Esperando solicitudes...");