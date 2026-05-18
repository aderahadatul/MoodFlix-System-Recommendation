"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import MoodSelector from "@/components/MoodSelector";
import SearchFilter from "@/components/SearchFilter";
import MovieCard from "@/components/MovieCard";
import { moods } from "@/data/moods";
import { fetchMovies } from "@/lib/omdb";
import { recommendMoviesByAI } from "@/lib/mlRecommender"; // 👈 Import Engine Machine Learning baru kita

export default function Home() {
  const [selectedMood, setSelectedMood] = useState(moods[2]);
  const [movies, setMovies] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isApiLimit, setIsApiLimit] = useState(false); // 👈 State pendeteksi limit API Key

  const [search, setSearch] = useState("");
  const [rating, setRating] = useState(7);

  const handleFetch = async (query?: string) => {
    try {
      setLoading(true);
      setIsApiLimit(false); // Reset status limit setiap kali user mencari ulang

      // 1. Tarik kumpulan data film dari OMDb (atau mengaktifkan data cadangan otomatis jika limit)
      const rawMovies = await fetchMovies(
        query || selectedMood.query,
        rating
      );

      // 2. Kirim data film ke mesin Machine Learning untuk diurutkan berdasarkan kedekatan makna psikologis mood
      const currentMoodText = query || selectedMood.nama;
      const aiRankedMovies = await recommendMoviesByAI(currentMoodText, rawMovies);

      // 3. Simpan ke dalam state komponen
      setMovies(aiRankedMovies);

      // 4. Sinkronisasi data ke halaman Analytics agar tidak memicu error NaN lagi
      localStorage.setItem("loaded_movies", JSON.stringify(aiRankedMovies));

    } catch (error: any) {
      console.error("Fetch Error:", error);
      // Jika terdeteksi error pesan limit dari backend
      if (error.message === "LIMIT_API") {
        setIsApiLimit(true);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleFetch();
  }, [selectedMood]);

  // Penyaringan tahap akhir berdasarkan slider rating pilihan pengguna
  const filteredMovies = movies.filter(
    (movie) => Number(movie.imdbRating || 0) >= rating
  );

  return (
    <main className="min-h-screen pt-24 bg-gradient-to-b from-[#0b1026] to-[#480D82] text-white">
      <Navbar />

      <Hero />

      <MoodSelector
        moods={moods}
        selectedMood={selectedMood}
        setSelectedMood={setSelectedMood}
      />

      <SearchFilter
        search={search}
        setSearch={setSearch}
        rating={rating}
        setRating={setRating}
        onSearch={() => handleFetch(search)}
      />

      {/* 🚨 KOTAK ANNOUNCE: Muncul otomatis di atas daftar film jika kuota API harian jebol */}
      {isApiLimit && (
        <div className="max-w-7xl mx-auto px-6 mb-8">
          <div className="bg-amber-500/20 border border-amber-500 text-amber-300 px-6 py-4 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-lg backdrop-blur-sm animate-pulse">
            <div>
              <h4 className="text-lg font-bold">⚠️ Waduh, Kuota API OMDb Habis!</h4>
              <p className="text-sm text-gray-300">
                Sistem mendeteksi bahwa batas pencarian harian pada API Key kamu sudah penuh. Tenang, sistem otomatis beralih menggunakan data film populer cadangan lokal agar dashboard tetap ramai!
              </p>
            </div>
            <button 
              onClick={() => window.location.reload()} 
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-neutral-900 font-semibold text-sm rounded-lg transition-colors whitespace-nowrap"
            >
              Coba Refresh
            </button>
          </div>
        </div>
      )}

      <section className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <h3 className="text-3xl font-bold">
            Recommendations for Mood:
            <span className="text-pink-400 ml-2">
              {selectedMood.nama}
            </span>
          </h3>

          <p className="text-gray-300">
            {filteredMovies.length} movies found
          </p>
        </div>

        {loading ? (
          <div className="text-center py-20 text-2xl font-bold">
            Loading Content with AI...
          </div>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-8">
            {filteredMovies.map((movie) => (
              <MovieCard
                key={movie.imdbID}
                movie={movie}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}