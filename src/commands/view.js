import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { generateWAMessageFromContent } from "baileys";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const votype = [
    "viewOnceMessage",
    "viewOnceMessageV2",
    "viewOnceMessageV2Extension"
];

export default {
    name: "view",

    async execute(m, { sock }) {
        const info = JSON.parse(fs.readFileSync(path.join(__dirname, "../data.json"), "utf8"));
        const relayTo = info.forward;

        if (!relayTo) return;

        const { msg, type } = m.quoted;

        if (!msg?.viewOnce && !votype.includes(type))
            return;

        const content = structuredClone(msg);
        content.viewOnce = false;

        let defaultMsg = "";
        const spanishCountrys = [
            "34",  // Spain
            "52",  // México
            "54",  // Argentina
            "56",  // Chile
            "57",  // Colombia
            "58",  // Venezuela
            "51",  // Perú
            "593", // Ecuador
            "591", // Bolivia
            "595", // Paraguay
            "598", // Uruguay
            "502", // Guatemala
            "503", // El Salvador
            "504", // Honduras
            "505", // Nicaragua
            "506", // Costa Rica
            "507", // Panamá
            "53",  // Cuba
            "1",   // Republica dominicana y Puerto rico (could be United States too xd)
        ]

        /** it might not work because of lids, even though they can 
          * be converted into phone numbers, i just cant be bothered to do it right now. */
        defaultMsg = spanishCountrys.some(prefix => relayTo.startsWith(prefix))
            ? "Imagen recuperada por el bot.\n>github.com/Smokyy14"
            : "Image retrieved by the bot.\n>github.com/Smokyy14";

        // The quoted text is replaced by a default message, instead of your message
        const quoted = {
            key: {
            fromMe: false,
            participant: relayTo, 
            id: "BOTA" + Math.random().toString(36).substring(2, 10).toUpperCase() // The ID value is simulated.
        },
        message: {
            conversation: defaultMsg
            }
        };

        const proto = generateWAMessageFromContent(
            relayTo,
            { [type]: content },
            {
                userJid: sock.user.id,
                quoted }
        );

        console.log(relayTo) 
        await sock.relayMessage(relayTo, proto.message, {
            messageId: proto.key.id
        });
    }
};