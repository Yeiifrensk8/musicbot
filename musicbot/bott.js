const { Telegraf } = require("telegraf");
const play = require("play-dl");
const ffmpeg = require("fluent-ffmpeg");
const { unlinkSync } = require("fs");

// Configurar cookies (¡método correcto!)
play.setToken({
    youtube: {
        cookie: ["./cookies.txt"], // ◄ Asegúrate de que la ruta sea correcta
    },
});

const bot = new Telegraf("7175764682:AAERbhQCcXxVGzLxv9tczPD6qq9af35oIqA");

bot.start((ctx) => {
    ctx.reply("Envía un enlace de YouTube.");
});

bot.on("text", async (ctx) => {
    const url = ctx.message.text;

    try {
    if (!url.includes("youtube.com/watch") && !url.includes("youtu.be/")) {
        return ctx.reply("❌ Enlace no válido.");
    }

    const info = await play.video_info(url);
    const title = info.video_details.title.replace(/[^\w\s]/gi, "");
    const outputPath = `./audio_${Date.now()}.mp3`;

    ctx.reply(`⬇️ Descargando: *${title}*...`, { parse_mode: "Markdown" });

    const audioStream = await play.stream(url, { quality: 2 });

    ffmpeg(audioStream.stream)
        .audioBitrate(128)
        .save(outputPath)
        .on("end", async () => {
            await ctx.replyWithAudio({ source: outputPath }, { title: title });
            unlinkSync(outputPath);
        })
        .on("error", (err) => {
            console.error("Error en FFmpeg:", err);
            ctx.reply("❌ Error al convertir el audio.");
        });

    } catch (error) {
        console.error("Error General:", error);
        ctx.reply("❌ Error al descargar. ¿El enlace es público y válido?");
    }
});

bot.launch();
console.log("Bot activo");