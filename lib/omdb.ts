export const fetchMovies = async (
  query: string,
  rating: number
) => {
  const apiKey = process.env.NEXT_PUBLIC_OMDB_API_KEY;

  if (!apiKey) {
    console.error("API Key OMDb belum terpasang di .env.local!");
    return [];
  }

  let allMovies: any[] = [];

  // Menarik sampai 5 halaman (Maksimal 50 film agar data banyak & ramai)
  for (let page = 1; page <= 5; page++) {
    try {
      const res = await fetch(
        `https://www.omdbapi.com/?apikey=${apiKey}&s=${encodeURIComponent(query)}&type=movie&page=${page}`
      );

      const data = await res.json();

      // Jika kuota harian API Key kamu habis
      if (data.Error === "Request limit reached!") {
        throw new Error("LIMIT_API");
      }

      if (data.Search && data.Response !== "False") {
        allMovies = [...allMovies, ...data.Search];
      } else {
        break; 
      }
    } catch (err) {
      if (err instanceof Error && err.message === "LIMIT_API") throw err;
      break;
    }
  }

  // Ambil detail rating, genre, dan plot untuk masing-masing film
  const detailedMovies = await Promise.all(
    allMovies.map(async (movie: any) => {
      try {
        const detailRes = await fetch(
          `https://www.omdbapi.com/?apikey=${apiKey}&i=${movie.imdbID}&plot=short`
        );
        const detailData = await detailRes.json();
          
        if (detailData.Error === "Request limit reached!") {
          throw new Error("LIMIT_API");
        }
          
        return detailData;
      } catch (err) {
        if (err instanceof Error && err.message === "LIMIT_API") throw err;
        return null; 
      }
    })
  );

  // Filter hanya mengembalikan film yang datanya valid dan ada responsenya
  return detailedMovies.filter(
    (movie) => movie && movie.Response === "True"
  );
};