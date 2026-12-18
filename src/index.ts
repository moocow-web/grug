import { App } from "@slack/bolt";
import { config } from "dotenv";

config();

const app = new App({
    token: process.env.SLACK_BOT_TOKEN!,
    signingSecret: process.env.SLACK_SIGNING_SECRET!,
});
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
    await app.start(process.env.PORT || 3000);
    app.logger.info("grug is armed. release the baby");
})();