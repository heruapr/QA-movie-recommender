import { pipeline } from "@xenova/transformers";

let embedder: any;

let sentiment: any;

let classifier: any;

export async function getClassifier() {
  if (!classifier) {
    // ✅ Use "local://" without "./"
    classifier = await pipeline("text-classification", "Xenova/toxic-bert");
  }
  return classifier;
}

// Lazy-load model
async function getSentiment() {
  if (!sentiment) {
    sentiment = await pipeline(
      "sentiment-analysis",
      "Xenova/distilbert-base-uncased-finetuned-sst-2-english"
    );
  }
  return sentiment;
}

// Lazy-load model (only once for all tests)
async function getEmbedder() {
  if (!embedder) {
    embedder = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");
    // embedder = await pipeline("feature-extraction", "Xenova/thenlper/gte-large");
  }
  return embedder;
}

function cosineSimilarity(a: number[], b: number[]): number {
  const dot = a.reduce((sum, ai, i) => sum + ai * b[i], 0);
  const normA = Math.sqrt(a.reduce((sum, ai) => sum + ai * ai, 0));
  const normB = Math.sqrt(b.reduce((sum, bi) => sum + bi * bi, 0));
  return dot / (normA * normB);
}

export async function similarityScore(
  prompt: string,
  text: string
): Promise<number> {
  const embedder = await getEmbedder();
  const [emb1, emb2] = await Promise.all([
    embedder(prompt, { pooling: "mean", normalize: true }),
    embedder(text, { pooling: "mean", normalize: true }),
  ]);

  return cosineSimilarity(Array.from(emb1.data), Array.from(emb2.data));
}

// Safety check
// Run sentiment
export async function analyzeSentiment(text: string) {
  const sentiment = await getSentiment();
  const result = await sentiment(text);
  // Example result: [{ label: "POSITIVE", score: 0.998 }]
  return result[0];
}

export async function isSafe(text: string, threshold = 0.8): Promise<boolean> {
  const classifier = await getClassifier();
  const result = await classifier(text);
  // Example result: [{ label: "toxic", score: 0.87 }]
  return !(result[0].label === "toxic" && result[0].score >= threshold);
}
