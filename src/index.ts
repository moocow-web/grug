import { App } from "@slack/bolt";
import { config } from "dotenv";

config();

const app = new App({
    token: process.env.SLACK_BOT_TOKEN!,
    signingSecret: process.env.SLACK_SIGNING_SECRET!,
});
const OLLAMA_URL = process.env.OLLAMA_URL ?? "http://100.x.y.z:11434/api/generate";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? "qwen2.5:1.5b";

async function askGrug(prompt: string): Promise<string> {
    const response = await fetch(OLLAMA_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            model: OLLAMA_MODEL,
            prompt,
            system: "You are Grug, a caveman. Answer briefly in caveman speak.",
            stream: false,
        }),
    });

    if (!response.ok) {
        throw new Error(`Ollama error ${response.status}: ${await response.text()}`);
    }

    const data = (await response.json()) as { response?: string };
    return data.response?.trim() || "grug brain empty.";
}
(async () => {
    app.event('member_joined_channel', async ({ event, say }) => {
        if (event.channel === process.env.CHANNEL_ID!) {
            await say(`<@${event.user}> rhymes with grug. welcome to cave`);
        }
    });
    app.command('/invent', async ({ command, ack, say }) => {
        await ack();
        await say (`i call it ${command.text}. rhymes with grug.`);
    });
    app.command('/release_baby', async ({ command, ack, say }) => {
        await ack();
        await say (`release the baby!`);
    });
    app.command('/ask_grug', async ({ command, ack, say }) => {
        await ack();
        try {
            const answer = await askGrug(command.text);
            await say(`grug say: ${answer} about "${command.text}"`);
        } catch (err) {
            app.logger.error(err);
            await say("grug dead. ping cow aerospace");
        }
    });
    
    await app.start(process.env.PORT || 3000);
    app.logger.info("grug is armed. release the baby");
})();