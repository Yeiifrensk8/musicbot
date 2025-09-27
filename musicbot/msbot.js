const TelegramBot = require("node-telegram-bot-api");
const ytdl = require("ytdl-core");
const ffmpeg = require("fluent-ffmpeg");
const { unlinkSync } = require("fs");

// Configuración del bot (usa 'polling' para desarrollo local)
const bot = new TelegramBot("7175764682:AAERbhQCcXxVGzLxv9tczPD6qq9af35oIqA", { polling: true });

// Cookies de YouTube (si las necesitas)
const cookieString = `.youtube.com	TRUE	/	TRUE	1778875301	__Secure-3PSID	g.a000vggCPHi1PlF16kiWqjKncDyTIAZq4mRXEWQnqN2zrsQ00Z6_rVz69BNm4f1uUd9uzky50wACgYKAdQSARESFQHGX2Mix5yZA5OQkYq_lM5Q0l7RlxoVAUF8yKoZlulCvO41pDLi6z1UrhHT0076
.youtube.com	TRUE	/	TRUE	1778875301	__Secure-3PAPISID	ZETmV5QSRUNLSARa/AB0CkqqFrw5CLAvTz
.youtube.com	TRUE	/	TRUE	1760343805	VISITOR_INFO1_LIVE	dKkkNiQ7iAM
.youtube.com	TRUE	/	TRUE	1760343805	VISITOR_PRIVACY_METADATA	CgJWRRIEGgAgZw%3D%3D
.youtube.com	TRUE	/	TRUE	1776383761	__Secure-1PSIDTS	sidts-CjIB7pHptdgrJI-x3kJwkhR2UbuqN3I6P4GDE89BTGu7fRpV60cFhG-yb1CUy0bJBuq68RAA
.youtube.com	TRUE	/	TRUE	1776383761	__Secure-3PSIDTS	sidts-CjIB7pHptdgrJI-x3kJwkhR2UbuqN3I6P4GDE89BTGu7fRpV60cFhG-yb1CUy0bJBuq68RAA
.youtube.com	TRUE	/	FALSE	1744858635	GOOGLE_ABUSE_EXEMPTION	ID=a8e7da67e49e03f1:TM=1744848273:C=r:IP=62.210.95.83-:S=UsjwaMKpfZh-uIuYRVsggyQ
.youtube.com	TRUE	/	TRUE	1779407921	LOGIN_INFO	AFmmF2swRQIgcbmlogQ1cKUAJca2ljY10PIca4VjEtV9csYswD6deNECIQDvbPx3kqQZjXTSkiYT3gnx6k6NGWZjLynVE_38hPJp8A:QUQ3MjNmeDk5dks1emx4VFhpU2tIWERKYzg1dzVONDNEZVdMY0x0QWstTUNHdzY1TnhOWS04RUJrTkVWbWczZEk1QVpMUkNqSjhjSmNrSXc5d2JDMHkxRzF2WVhDUkYyZ2RmYnU3RUtBY25oeHA3d0g3REJOZ29GejZPc2ZKWDUtRTc5b2FwZ3M3Y09BVjI5RXppSlVtbzVkQ2FsMUJXLUV3
.youtube.com	TRUE	/	TRUE	1779407928	PREF	f6=40000000&tz=America.Caracas&f5=20000&f7=100
.youtube.com	TRUE	/	TRUE	1776383941	__Secure-3PSIDCC	AKEyXzVz0f9eqGk2MPO7qzWrdaP6ELsTA_rw6by5BPpATKrLkYv2jFZqfjsp0Lo-TDxBP59BW4o
`.replace(/\n|\t/g, "");

// Manejador de mensajes
bot.on("message", async (msg) => {
    const chatId = msg.chat.id;
    const url = msg.text;

    try {
        // Validar URL
        if (!ytdl.validateURL(url)) {
        return bot.sendMessage(chatId, "❌ ¡Enlace de YouTube no válido!");
        }

        // Obtener info del video
        const info = await ytdl.getInfo(url, {
        requestOptions: { headers: { cookie: cookieString } },
        });
        const title = info.videoDetails.title.replace(/[^\w\s]/gi, "");
        const outputPath = `./${Date.now()}_${title}.mp3`;

        await bot.sendMessage(chatId, `⬇️ Descargando: ${title}...`);

        // Descargar audio
        const audioStream = ytdl(url, {
        quality: "highestaudio",
        highWaterMark: 1 << 25,
        requestOptions: { headers: { cookie: cookieString } },
        });

        // Convertir a MP3
        ffmpeg(audioStream)
        .audioBitrate(128)
        .save(outputPath)
        .on("end", async () => {
            await bot.sendAudio(chatId, outputPath, {
            title: title,
            performer: "YouTube",
            });
            unlinkSync(outputPath); // Eliminar archivo temporal
        })
        .on("error", (err) => {
            console.error("Error en FFmpeg:", err);
            bot.sendMessage(chatId, "❌ Error al procesar el audio.");
        });

    } catch (error) {
        console.error("Error General:", error);
        bot.sendMessage(chatId, "❌ Error crítico. ¿El video es público?");
    }
});

console.log("Bot escuchando mensajes... 🚀");