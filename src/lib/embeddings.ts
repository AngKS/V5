// Potion 2M uses WordPiece and a normalized mean of static token embeddings.
// Keep the per-token scale (the model already downweights frequent tokens).
export function loadEncoder(bytes: ArrayBuffer) {
  const dimensions = 64;
  const stride = 4 + dimensions;
  const size = 29528;
  const tokens: string[] = JSON.parse(
    new TextDecoder().decode(new Uint8Array(bytes, size * stride)),
  );
  if (tokens.length !== size) throw Error("Invalid search model");
  const vocab = new Map(tokens.map((token, id) => [token, id]));
  const values = new DataView(bytes);
  return (words: string[]) => {
    const result = new Float32Array(dimensions);
    for (const word of words) {
      if (word.length > 100) continue;
      const parts: number[] = [];
      let start = 0;
      while (start < word.length) {
        let end = word.length;
        let id;
        for (; end > start; end--) {
          id = vocab.get((start ? "##" : "") + word.slice(start, end));
          if (id !== undefined) break;
        }
        if (id === undefined) break;
        parts.push(id);
        start = end;
      }
      if (start !== word.length) continue;
      for (const id of parts) {
        const offset = id * stride;
        const scale = values.getFloat32(offset, true);
        for (let j = 0; j < dimensions; j++)
          result[j] += values.getInt8(offset + 4 + j) * scale;
      }
    }
    const length = Math.hypot(...result) || 1;
    return result.map((x) => x / length);
  };
}
export type Encoder = ReturnType<typeof loadEncoder>;
