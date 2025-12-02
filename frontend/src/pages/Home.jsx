import MovieCard from "../components/MovieCard";
import { useState, useEffect, useRef } from "react";
import { searchMovies, getPopularMovies, getMoviesByGenre } from "../services/api";
import "../css/Home.css";

function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [movies, setMovies] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [categories, setCategories] = useState([
    { id: 28, name: "Action", icon: "🎬" },
    { id: 27, name: "Horror", icon: "👻" },
    { id: 878, name: "Science Fiction", icon: "🚀" },
    { id: 35, name: "Comedy", icon: "😂" },
    { id: 18, name: "Drama", icon: "🎭" },
    { id: 10751, name: "Family", icon: "👨‍👩‍👧‍👦" }
  ]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const searchTimeoutRef = useRef(null);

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

  useEffect(() => {
    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // If search query is empty, hide suggestions
    if (!searchQuery.trim()) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    // Set new timeout for debounced search
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const searchResults = await searchMovies(searchQuery);
        setSuggestions(searchResults.slice(0, 5)); // Show only first 5 results
        setShowSuggestions(true);
      } catch (err) {
        console.log(err);
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 300); // 300ms delay

    // Cleanup function to clear timeout
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return
    if (loading) return

    setLoading(true)
    setShowSuggestions(false);
    try {
        const searchResults = await searchMovies(searchQuery)
        setMovies(searchResults)
        setError(null)
    } catch (err) {
        console.log(err)
        setError("Failed to search movies...")
    } finally {
        setLoading(false)
    }
  };

  const handleSuggestionClick = (movieTitle) => {
    setSearchQuery(movieTitle);
    setShowSuggestions(false);
    // Trigger search immediately
    const fakeEvent = { preventDefault: () => {} };
    handleSearch(fakeEvent);
  };

  const loadMoviesByCategory = async (genreId) => {
    setLoading(true);
    try {
      const genreMovies = await getMoviesByGenre(genreId);
      setMovies(genreMovies);
      setError(null);
    } catch (err) {
      console.log(err);
      setError("Failed to load movies for this category...");
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryClick = (category) => {
    setSelectedCategory(category);
    loadMoviesByCategory(category.id);
  };

  const handleAllMoviesClick = () => {
    setSelectedCategory(null);
    setSearchQuery("");
    setSuggestions([]);
    setShowSuggestions(false);
    
    // Load popular movies
    const loadPopularMovies = async () => {
      setLoading(true);
      try {
        const popularMovies = await getPopularMovies();
        setMovies(popularMovies);
        setError(null);
      } catch (err) {
        console.log(err);
        setError("Failed to load movies...");
      } finally {
        setLoading(false);
      }
    };
    
    loadPopularMovies();
  };


  return (
    <div className="home">
      <div className="hero-section">
        <h1 className="hero-title">Welcome to MovieHub</h1>
        <p className="hero-subtitle">Discover your next favorite movie</p>
      </div>
      
      <form onSubmit={handleSearch} className="search-form">
        <input
          type="text"
          placeholder="Search for movies..."
          className="search-input"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <button type="submit" className="search-button">
          Search
        </button>
      </form>
      
      <div className="categories-section">
        <h2 className="section-title">Browse by Category</h2>
        <div className="categories-container">
          <button 
            className={`category-item ${!selectedCategory ? 'active' : ''}`}
            onClick={handleAllMoviesClick}
          >
            <span className="category-icon">🌟</span>
            <span className="category-name">All Movies</span>
          </button>
          {categories.map((category) => (
            <button 
              key={category.id}
              className={`category-item ${selectedCategory && selectedCategory.id === category.id ? 'active' : ''}`}
              onClick={() => handleCategoryClick(category)}
            >
              <span className="category-icon">{category.icon}</span>
              <span className="category-name">{category.name}</span>
            </button>
          ))}
        </div>
      </div>
      
      {showSuggestions && suggestions.length > 0 && (
        <div className="search-suggestions">
          <ul className="suggestions-list">
            {suggestions.map((movie) => (
              <li 
                key={movie.id} 
                className="suggestion-item"
                onClick={() => handleSuggestionClick(movie.title)}
              >
                <div className="suggestion-poster">
                  {movie.poster_path ? (
                    <img 
                      src={`https://image.tmdb.org/t/p/w92${movie.poster_path}`} 
                      alt={movie.title}
                    />
                  ) : (
                    <div className="no-poster">No Image</div>
                  )}
                </div>
                <div className="suggestion-info">
                  <div className="suggestion-title">{movie.title}</div>
                  <div className="suggestion-year">{movie.release_date?.substring(0, 4) || 'N/A'}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

        {error && <div className="error-message">{error}</div>}

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <div className="movies-section">
          <h2 className="section-title">
            {selectedCategory ? selectedCategory.name + ' Movies' : 'Popular Movies'}
          </h2>
          <div className="movies-grid">
            {movies.map((movie) => (
              <MovieCard movie={movie} key={movie.id} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;
