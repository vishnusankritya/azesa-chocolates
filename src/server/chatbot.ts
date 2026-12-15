import { eq } from "drizzle-orm";
import { db } from "@/db";
import { serial } from "@/db/mutex";
import { chatbotSettings } from "@/db/schema";
import { DEFAULT_CHATBOT_SETTINGS, type ChatbotSettings } from "@/lib/chatbot";

const ROW_ID = "default";

/** Read the chatbot config, falling back to defaults when the row is missing. */
export async function getChatbotSettings(): Promise<ChatbotSettings> {
  const [row] = await serial(() =>
    db.select().from(chatbotSettings).where(eq(chatbotSettings.id, ROW_ID)).limit(1)
  );
  if (!row) return DEFAULT_CHATBOT_SETTINGS;
  return {
    enabled: row.enabled,
    botName: row.botName,
    greeting: row.greeting,
    quickReplies: row.quickReplies?.length ? row.quickReplies : DEFAULT_CHATBOT_SETTINGS.quickReplies,
  };
}

/** Insert-or-update the single settings row. */
export async function saveChatbotSettings(patch: Partial<ChatbotSettings>): Promise<ChatbotSettings> {
  const current = await getChatbotSettings();
  const next = { ...current, ...patch };

  await serial(() =>
    db
      .insert(chatbotSettings)
      .values({
        id: ROW_ID,
        enabled: next.enabled,
        botName: next.botName,
        greeting: next.greeting,
        quickReplies: next.quickReplies,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: chatbotSettings.id,
        set: {
          enabled: next.enabled,
          botName: next.botName,
          greeting: next.greeting,
          quickReplies: next.quickReplies,
          updatedAt: new Date(),
        },
      })
  );

  return next;
}