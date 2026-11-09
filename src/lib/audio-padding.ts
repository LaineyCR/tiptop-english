// Preserve every PCM sample while giving audio output time to wake up.
export function padWavStart(buffer: ArrayBuffer, milliseconds = 60): Uint8Array {
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  const tag = (offset: number) => String.fromCharCode(...bytes.slice(offset, offset + 4));
  if (bytes.length < 44 || tag(0) !== "RIFF" || tag(8) !== "WAVE") throw new Error("Invalid WAV");
  let byteRate = 0;
  let alignment = 0;
  for (let offset = 12; offset + 8 <= bytes.length;) {
    const size = view.getUint32(offset + 4, true);
    if (offset + 8 + size > bytes.length) throw new Error("Truncated WAV");
    if (tag(offset) === "fmt " && size >= 16) {
      if (view.getUint16(offset + 8, true) !== 1 || view.getUint16(offset + 22, true) !== 16) throw new Error("Unsupported WAV");
      byteRate = view.getUint32(offset + 16, true);
      alignment = view.getUint16(offset + 20, true);
    }
    if (tag(offset) === "data" && byteRate > 0 && alignment > 0) {
      const padding = Math.round(byteRate * milliseconds / 1000 / alignment) * alignment;
      const start = offset + 8;
      let silentBytes = 0;
      // Remove only exact digital silence, never a quiet first syllable.
      while (silentBytes + alignment <= size) {
        const frame = bytes.subarray(start + silentBytes, start + silentBytes + alignment);
        if (frame.some((sample) => sample !== 0)) break;
        silentBytes += alignment;
      }
      const result = new Uint8Array(bytes.length - silentBytes + padding);
      result.set(bytes.subarray(0, start));
      result.set(bytes.subarray(start + silentBytes), start + padding);
      const header = new DataView(result.buffer);
      header.setUint32(4, result.length - 8, true);
      header.setUint32(offset + 4, size - silentBytes + padding, true);
      return result;
    }
    offset += 8 + size + (size % 2);
  }
  throw new Error("Missing WAV data");
}