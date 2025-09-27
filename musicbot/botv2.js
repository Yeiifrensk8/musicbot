const { Telegraf } = require("telegraf");
const { stream, video_info } = require("play-dl");
const ffmpeg = require("fluent-ffmpeg");
const { createWriteStream, unlinkSync } = require("fs");

const bot = new Telegraf("7175764682:AAERbhQCcXxVGzLxv9tczPD6qq9af35oIqA");

bot.start((ctx) => {
    ctx.reply("¡Envía un enlace de YouTube!");
});

bot.on("text", async (ctx) => {
    const url = ctx.message.text;

    try {
        // Validar URL
        if (!url.includes("youtube.com/watch") && !url.includes("youtu.be/")) {
        return ctx.reply("❌ Enlace no válido.");
        }

        // Obtener info del video
        const info = await video_info(url);
        const title = info.video_details.title.replace(/[^\w\s]/gi, "");
        
        ctx.reply(`⬇️ Descargando: *${title}*...`, { parse_mode: "Markdown" });

        // Descargar audio en formato MP3
        const audioStream = await stream(url, { quality: 2, discordPlayerCompatibility: false });
        //const outputPath = `./${title}.mp3`;
        const outputPath = `./audio_${Date.now()}.mp3`; // Ejemplo: ./audio_1716831234567.mp3

        /*ffmpeg(audioStream.stream)
        .audioBitrate(128)
        .save(outputPath)
        .on("end", async () => {
            await ctx.replyWithAudio({ source: outputPath }, { title: title });
            unlinkSync(outputPath);
        })
        .on("error", (err) => {
            ctx.reply("❌ Error al convertir el audio.");
            console.error(err);
        });*/
        ffmpeg(audioStream.stream)
        .audioBitrate(128)
        .save(outputPath)
        .on("end", async () => {
            await ctx.replyWithAudio({ source: outputPath }, { title: title });
            unlinkSync(outputPath);
        })
        .on("error", (err) => {
            console.error("Error en FFmpeg:", err); // ¡Esto mostrará el error real!
            ctx.reply("❌ Falló la conversión del audio.");
        });        

    } catch (error) {
        ctx.reply("❌ Error: No se pudo descargar el audio. Intenta con otro enlace.");
        console.error("Error detallado:", error); // ¡Revisa la consola para ver esto!
    }
});

bot.launch();
console.log("Bot activo");