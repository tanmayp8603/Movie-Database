import "../css/Favorites.css";
import { useMovieContext } from "../contexts/MovieContext";
import MovieCard from "../components/MovieCard";

function Favorites() {
  const { favorites } = useMovieContext();

  if (favorites && favorites.length > 0) {
    return (
      <div className="favorites">
        <div className="favorites-header">
          <h2>Your Favorite Movies</h2>
          <p className="favorites-count">{favorites.length} movie{favorites.length !== 1 ? 's' : ''} favorited</p>
        </div>
        <div className="movies-grid">
          {favorites.map((movie) => (
            <MovieCard movie={movie} key={movie.id} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="favorites-empty">
      <div className="favorites-empty-icon">❤️</div>
      <h2>No Favorite Movies Yet</h2>
      <p>Start adding movies to your favorites and they will appear here!</p>
      <button className="favorites-empty-button" onClick={() => window.location.href = '/'}>
        Browse Movies
      </button>
    </div>
  );
}

export default Favorites;
