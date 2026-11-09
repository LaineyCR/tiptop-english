import { createServerFn } from "@tanstack/react-start";

// Public (students have no accounts). Input is capped and audio is cached, so each sentence is generated once.
export const getSpeech = createServerFn({ method: "POST" })
  .inputValidator((d: { text: string }) => {
    const text = String(d?.text ?? "").replace(/\s+/g, " ").trim();
    if (!text || text.length > 300) throw new Error("Invalid text");
    return { text };
  })
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const hashBuf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("v2|" + data.text));
    const key = [...new Uint8Array(hashBuf)].map((b) => b.toString(16).padStart(2, "0")).join("") + ".wav";
    const bucket = supabaseAdmin.storage.from("tts");

    const existing = await bucket.createSignedUrl(key, 60 * 60 * 24);
    if (existing.data?.signedUrl) {
      const head = await fetch(existing.data.signedUrl, { method: "HEAD" });
      if (head.ok) return { url: existing.data.signedUrl };
    }

    const { generateSpeech } = await import("@lovable.dev/ai-gateway");
    const res = await generateSpeech({
      model: "google/gemini-3.1-flash-tts-preview",
      contents: [{ role: "user", parts: [{ text: `Say the following at a natural, brisk everyday conversational speed — the pace of a friendly British English teacher chatting normally with a 12-year-old. Do not slow down, do not stretch or drag the words, do not add long pauses. Keep only the briefest pause between sentences. Say exactly: ${data.text}` }] }],
      generationConfig: {
        responseModalities: ["AUDIO"],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Kore" } } },
      },
    } as Parameters<typeof generateSpeech>[0]);
    const blob = await res.blob();
    const up = await bucket.upload(key, blob, { contentType: "audio/wav", upsert: true });
    if (up.error) console.error("tts upload", up.error.message);
    const signed = await bucket.createSignedUrl(key, 60 * 60 * 24);
    if (!signed.data?.signedUrl) throw new Error("Audio unavailable");
    return { url: signed.data.signedUrl };
  });
