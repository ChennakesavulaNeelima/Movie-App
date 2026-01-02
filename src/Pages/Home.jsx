import MovieCard from "../components/MovieCard";
import { useState, useEffect } from "react";
import { searchMovies, getPopularMovies } from "../services/Api";
import "../css/Home.css";

function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [movies, setMovies] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState("");


  useEffect(() => {
    const loadPopularMovies = async () => {
      try {
        const popularMovies = await getPopularMovies();
        setMovies(popularMovies);
      } catch (err) {
        console.log(err);
        setError("Failed to load movies...");
      } finally {
        setLoading(false);
      }
    };

    loadPopularMovies();
  }, []);
   

 const handleSearch = async (e) => {
  e.preventDefault();
  if (!searchQuery.trim()) return;
  if (loading) return;

  setLoading(true);
  try {
    const results = await searchMovies(searchQuery);

    let filteredResults = results;

    if (selectedYear) {
      const maxYear = Number(selectedYear);

      filteredResults = results.filter(movie => {
        if (!movie.release_date) return false;

        const movieYear = Number(movie.release_date.split("-")[0]);
        return movieYear === maxYear;
      });
    }

    
  filteredResults.sort((a, b) => {
    const dateA = a.release_date ? new Date(a.release_date) : 0;
    const dateB = b.release_date ? new Date(b.release_date) : 0;
    return dateB - dateA; // latest first
  });


    setMovies(filteredResults);
    setError(null);
  } catch (err) {
    setError("Failed to search movies...");
  } finally {
    setLoading(false);
  }
};



  return (
    <div className="home">
      <form onSubmit={handleSearch} className="search-form">
        <input
          type="text"
          placeholder="Search for movies..."
          className="search-input"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
         
           <select
              className="year-filter"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
           >
            <option value="">All Years</option>
            {Array.from({ length: 40 }, (_, i) => {
              const year = new Date().getFullYear() - i;
              return (
                <option key={year} value={year}>
                  {year}
                </option>
                );
              })}
          </select>
        <button type="submit" className="search-button">
          Search
        </button>
      </form>

        {error && <div className="error-message">{error}</div>}
          
           {loading ? (
                <div className="loading">Loading...</div>
              ) : movies.length === 0 ? (
                <div className="no-movies">
                  No movies found for {selectedYear || "this search"}.
                </div>
              ) : (
                <div className="movies-grid">
                  {movies.map((movie) => (
                    <MovieCard movie={movie} key={movie.id} />
                  ))}
                </div>
              )}

    </div>
  );
}

export default Home;