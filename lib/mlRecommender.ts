import { GoogleGenAI } from "@google/genai"; // 👈 SEKARANG TANPA KURUNG KURAWAL (Ini rahasianya!)

// Ambil API Key dari .env.local dengan aman
const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";

// Inisialisasi Google Gen AI (hanya jika API Key tersedia)
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

// 1. Fungsi ML untuk mengubah teks menjadi vektor angka (Embedding)
async function getEmbedding(text: string): Promise<number[]> {
  if (!ai) return [];
  
  try {
    const response = await ai.models.embedContent({
      model: "text-embedding-004",
      contents: text,
    });
    
    if (response.embeddings?.[0]?.values) {
      return response.embeddings[0].values;
    }
    return [];
  } catch (error) {
    console.error("⚠️ ML Embedding Error:", error);
    return [];
  }
}

// 2. Rumus Matematika ML: Cosine Similarity untuk menghitung kedekatan makna
function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length === 0 || vecB.length === 0) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

// 3. Fungsi Utama: Menyaring dan mengurutkan film berdasarkan kecocokan AI
export const recommendMoviesByAI = async (userMoodDescription: string, moviesList: any[]) => {
  // Jika API Key Gemini belum dipasang / eror, langsung kembalikan data film apa adanya (anti crash!)
  if (!ai || moviesList.length === 0) {
    return moviesList;
  }

  // Ambil koordinat vektor dari mood/curhatan user
  const userVector = await getEmbedding(userMoodDescription);
  if (userVector.length === 0) return moviesList;

  // Hitung skor kemiripan untuk setiap sinopsis film (Plot)
  const scoredMovies = await Promise.all(
    moviesList.map(async (movie) => {
      const moviePlot = movie.Plot && movie.Plot !== "N/A" ? movie.Plot : movie.Title;
      const movieVector = await getEmbedding(moviePlot);
      
      const similarityScore = cosineSimilarity(userVector, movieVector);
      
      return {
        ...movie,
        aiScore: similarityScore // Selipkan skor kecocokan AI ke dalam data film
      };
    })
  );

  // Urutkan film dari yang skor AI-nya paling tinggi (paling cocok dengan mood)
  return scoredMovies.sort((a, b) => b.aiScore - a.aiScore);
};