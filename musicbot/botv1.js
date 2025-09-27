const { Telegraf } = require("telegraf");
const ytdl = require("ytdl-core");
const ffmpeg = require("fluent-ffmpeg");
const { createWriteStream, unlinkSync } = require("fs");

const bot = new Telegraf("7175764682:AAERbhQCcXxVGzLxv9tczPD6qq9af35oIqA"); // Reemplaza con tu token

// Comando de inicio
bot.start((ctx) => {
    ctx.reply("¡Hola! Envíame un enlace de YouTube y te enviaré el audio.");
});

// Manejar mensajes con URLs de YouTube
bot.on("text", async (ctx) => {
    const url = ctx.message.text;
    
    if (!ytdl.validateURL(url)) {
        return ctx.reply("❌ Enlace no válido. Asegúrate de que sea de YouTube.");
    }

    try {
        // Descargar audio
        const info = await ytdl.getInfo(url);
        const title = info.videoDetails.title.replace(/[^\w\s]/gi, ""); // Limpiar título

        ctx.reply(`⬇️ Descargando: *${title}*...`, { parse_mode: "Markdown" });

        // Convertir a MP3 usando ytdl-core + ffmpeg
        const audioStream = ytdl(url, { quality: "highestaudio" });
        const outputPath = `./${title}.mp3`;

        ffmpeg(audioStream)
        .audioBitrate(128)
        .save(outputPath)
        .on("end", async () => {
            // Enviar el archivo a Telegram
            await ctx.replyWithAudio(
            { source: outputPath },
            { title: title }
            );
            
            // Eliminar el archivo después de enviarlo
            unlinkSync(outputPath);
        });

    } catch (error) {
        ctx.reply("❌ Error al procesar el enlace. Intenta de nuevo.");
        console.error(error);
    }
});

// Iniciar el bot
bot.launch();
console.log("Bot en ejecución...");