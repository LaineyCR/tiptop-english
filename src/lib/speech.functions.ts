import { createServerFn } from "@tanstack/react-start";
import { padWavStart } from "./audio-padding";

// Public (students have no accounts). Input is capped and audio is cached, so each sentence is generated once.
export const getSpeech = createServerFn({ method: "POST" })
  .inputValidator((d: { text: string }) => {
    const text = String(d?.text ?? "").replace(/\s+/g, " ").trim();
    if (!text || text.length > 300) throw new Error("Invalid text");
    return { text };
  })
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const hashBuf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("v4-short-start|" + data.text));
    const key = [...new Uint8Array(hashBuf)].map((b) => b.toString(16).padStart(2, "0")).join("") + ".wav";
    const bucket = supabaseAdmin.storage.from("tts");

    const existing = await bucket.createSignedUrl(key, 60 * 60 * 24);
    if (existing.data?.signedUrl) {
      const head = await fetch(existing.data.signedUrl, { method: "HEAD" });
      if (head.ok) return { url: existing.data.signedUrl };
    }

    // Reuse the same voice recording, shortening its silence without regenerating.
    const oldHash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("v3-steady-kore-padded|" + data.text));
    const oldKey = [...new Uint8Array(oldHash)].map((b) => b.toString(16).padStart(2, "0")).join("") + ".wav";
    const previous = await bucket.download(oldKey);
    if (previous.data) {
      const shortened = padWavStart(await previous.data.arrayBuffer());
      const saved = await bucket.upload(key, new Blob([shortened.buffer as ArrayBuffer], { type: "audio/wav" }), { contentType: "audio/wav", upsert: true });
      if (saved.error) throw new Error("Audio unavailable");
      const signed = await bucket.createSignedUrl(key, 60 * 60 * 24);
      if (!signed.data?.signedUrl) throw new Error("Audio unavailable");
      return { url: signed.data.signedUrl };
    }

    const { generateSpeech } = await import("@lovable.dev/ai-gateway");
    const res = await generateSpeech({
      model: "google/gemini-3.1-flash-tts-preview",
      contents: [{ role: "user", parts: [{ text: `Use one consistent female British English voice throughout. Read at a normal conversational pace with steady articulation. Keep exactly the same speaking pace for every sentence, including the final sentence: do not speed up, rush the ending, or shorten words. Pronounce every word fully, including each initial "I'm" and "I have". Leave a short clear pause between sentences. Do not read as a rushed list. Read only this text: ${data.text}` }] }],
      generationConfig: {
        responseModalities: ["AUDIO"],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Kore" } } },
      },
    } as Parameters<typeof generateSpeech>[0]);
    const generated = await res.blob();
    const padded = padWavStart(await generated.arrayBuffer());
    const blob = new Blob([padded.buffer as ArrayBuffer], { type: "audio/wav" });
    const up = await bucket.upload(key, blob, { contentType: "audio/wav", upsert: true });
    if (up.error) console.error("tts upload", up.error.message);
    const signed = await bucket.createSignedUrl(key, 60 * 60 * 24);
    if (!signed.data?.signedUrl) throw new Error("Audio unavailable");
    return { url: signed.data.signedUrl };
  });
