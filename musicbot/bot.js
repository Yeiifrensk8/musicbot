const { Telegraf } = require("telegraf");
const ytdl = require("ytdl-core");
const ffmpeg = require("fluent-ffmpeg");
const { unlinkSync } = require("fs");

const bot = new Telegraf("7175764682:AAERbhQCcXxVGzLxv9tczPD6qq9af35oIqA");

// Cookies de YouTube (configuración global)
const cookieString = `
.youtube.com	TRUE	/	TRUE	1778875301	__Secure-3PSID	g.a000vggCPHi1PlF16kiWqjKncDyTIAZq4mRXEWQnqN2zrsQ00Z6_rVz69BNm4f1uUd9uzky50wACgYKAdQSARESFQHGX2Mix5yZA5OQkYq_lM5Q0l7RlxoVAUF8yKoZlulCvO41pDLi6z1UrhHT0076
.youtube.com	TRUE	/	TRUE	1778875301	__Secure-3PAPISID	ZETmV5QSRUNLSARa/AB0CkqqFrw5CLAvTz
.youtube.com	TRUE	/	TRUE	1760343805	VISITOR_INFO1_LIVE	dKkkNiQ7iAM
.youtube.com	TRUE	/	TRUE	1760343805	VISITOR_PRIVACY_METADATA	CgJWRRIEGgAgZw%3D%3D
.youtube.com	TRUE	/	TRUE	1776383761	__Secure-1PSIDTS	sidts-CjIB7pHptdgrJI-x3kJwkhR2UbuqN3I6P4GDE89BTGu7fRpV60cFhG-yb1CUy0bJBuq68RAA
.youtube.com	TRUE	/	TRUE	1776383761	__Secure-3PSIDTS	sidts-CjIB7pHptdgrJI-x3kJwkhR2UbuqN3I6P4GDE89BTGu7fRpV60cFhG-yb1CUy0bJBuq68RAA
.youtube.com	TRUE	/	FALSE	1744858635	GOOGLE_ABUSE_EXEMPTION	ID=a8e7da67e49e03f1:TM=1744848273:C=r:IP=62.210.95.83-:S=UsjwaMKpfZh-uIuYRVsggyQ
.youtube.com	TRUE	/	TRUE	1779407921	LOGIN_INFO	AFmmF2swRQIgcbmlogQ1cKUAJca2ljY10PIca4VjEtV9csYswD6deNECIQDvbPx3kqQZjXTSkiYT3gnx6k6NGWZjLynVE_38hPJp8A:QUQ3MjNmeDk5dks1emx4VFhpU2tIWERKYzg1dzVONDNEZVdMY0x0QWstTUNHdzY1TnhOWS04RUJrTkVWbWczZEk1QVpMUkNqSjhjSmNrSXc5d2JDMHkxRzF2WVhDUkYyZ2RmYnU3RUtBY25oeHA3d0g3REJOZ29GejZPc2ZKWDUtRTc5b2FwZ3M3Y09BVjI5RXppSlVtbzVkQ2FsMUJXLUV3
.youtube.com	TRUE	/	TRUE	1779407928	PREF	f6=40000000&tz=America.Caracas&f5=20000&f7=100
.youtube.com	TRUE	/	TRUE	1776383941	__Secure-3PSIDCC	AKEyXzVz0f9eqGk2MPO7qzWrdaP6ELsTA_rw6by5BPpATKrLkYv2jFZqfjsp0Lo-TDxBP59BW4o
`.replace(/\n|\t/g, ""); // ◄ ¡Formatea las cookies aquí!

// Comando de inicio
bot.start((ctx) => {
    ctx.reply("🎵 Envíame un enlace de YouTube.");
});

// Manejar mensajes con URLs
bot.on("text", async (ctx) => {
    const url = ctx.message.text;

    try {
        // Validar URL
        if (!ytdl.validateURL(url)) {
        return ctx.reply("❌ ¡Enlace no válido! Asegúrate de que sea de YouTube.");
        }

        // Obtener info del video
        const info = await ytdl.getInfo(url, {
        requestOptions: { headers: { cookie: cookieString } }, // ◄ Aplicar cookies aquí
        });

        const title = info.videoDetails.title.replace(/[^\w\s]/gi, "");
        const outputPath = `./${Date.now()}_${title}.mp3`;

        ctx.reply(`⬇️ Descargando: *${title}*...`, { parse_mode: "Markdown" });

        // Descargar audio
        const audioStream = ytdl(url, {
        quality: "highestaudio",
        highWaterMark: 1 << 25,
        requestOptions: { headers: { cookie: cookieString } }, // ◄ Cookies aquí también
        });

        // Convertir a MP3
        ffmpeg(audioStream)
        .audioBitrate(128)
        .save(outputPath)
        .on("end", async () => {
            await ctx.replyWithAudio({ source: outputPath }, { title: title });
            unlinkSync(outputPath);
        })
        .on("error", (err) => {
            console.error("🔥 Error en FFmpeg:", err);
            ctx.reply("❌ Error al procesar el audio.");
        });

    } catch (error) {
        console.error("🚨 Error General:", error);
        ctx.reply("❌ Error crítico. ¿El video es público?");
    }
});

// Iniciar el bot
bot.launch();
console.log("Bot en línea 🚀");