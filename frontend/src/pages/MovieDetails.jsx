import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getMovieDetails } from "../services/api";
import "../css/MovieDetails.css";

function MovieDetails() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMovieDetails = async () => {
      try {
        setLoading(true);
        const movieData = await getMovieDetails(id);
        setMovie(movieData);
      } catch (err) {
        console.error(err);
        setError("Failed to load movie details");
      } finally {
        setLoading(false);
      }
    };

    fetchMovieDetails();
  }, [id]);

  if (loading) {
    return <div className="movie-details loading">Loading...</div>;
  }

  if (error) {
    return <div className="movie-details error">{error}</div>;
  }

  if (!movie) {
    return <div className="movie-details error">Movie not found</div>;
  }

  return (
    <div className="movie-details">
      <div className="movie-details-header">
        <Link to="/" className="back-button">
          ← Back to Home
        </Link>
      </div>
      
      <div className="movie-details-content">
        <div className="movie-poster">
          <img 
            src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`} 
            alt={movie.title}
          />
          <div className="movie-rating-badge">
            <span className="rating-value">{movie.vote_average.toFixed(1)}</span>
          </div>
        </div>
        
        <div className="movie-info">
          <h1>{movie.title}</h1>
          <p className="movie-tagline">{movie.tagline}</p>
          
          <div className="movie-meta">
            <span className="release-date">
              📅 {movie.release_date}
            </span>
            <span className="rating">
              ⭐ {movie.vote_average.toFixed(1)}/10 ({movie.vote_count} votes)
            </span>
            <span className="runtime">
              ⏱️ {movie.runtime} minutes
            </span>
          </div>
          
          <div className="genres">
            {movie.genres?.map(genre => (
              <span key={genre.id} className="genre">
                {genre.name}
              </span>
            ))}
          </div>
          
          <h2>Overview</h2>
          <p className="overview">{movie.overview}</p>
          
          <div className="movie-actions">
            <button className="action-button favorite-button">
              ❤️ Add to Favorites
            </button>
            <button className="action-button watchlist-button">
              📋 Add to Watchlist
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MovieDetails;