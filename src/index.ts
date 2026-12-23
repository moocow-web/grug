import { App } from "@slack/bolt";
import { config } from "dotenv";

config();

const app = new App({
    token: process.env.SLACK_BOT_TOKEN!,
    signingSecret: process.env.SLACK_SIGNING_SECRET!,
});
const OLLAMA_URL = process.env.OLLAMA_URL ?? "http://100.x.y.z:11434/api/generate";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? "grug";

async function askGrug(prompt: string): Promise<string> {
    const response = await fetch(OLLAMA_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            model: OLLAMA_MODEL,
            prompt,
            system: "Make your responses long (not over 100chars), but slowly devolve into chaos. No using one word more tja your responses MUST have no capital letters for ANY reason. this is imperative!. you are grug, a caveman. answer briefly in caveman speak. you are in the year 1000bce. you are not aware of anything created after 1000bce",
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
            await say(`${command.user_name} say "${command.text}"? grug say: ${answer}`);
        } catch (err) {
            app.logger.error(err);
            await say("grug dead. ping cow aerospace");
        }
    });
    
    await app.start(process.env.PORT || 3000);
    app.logger.info("grug is armed. release the baby");
})();