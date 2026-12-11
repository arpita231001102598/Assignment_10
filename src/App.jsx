
import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "https://www.omdbapi.com/";
const API_KEY = import.meta.env.VITE_OMDB_API_KEY;

function App() {
  const [query, setQuery] = useState("");
  const [movies, setMovies] = useState([]);
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cinescope-favorites")) || [];
    } catch {
      return [];
    }
  });

  const [activeTab, setActiveTab] = useState("discover");
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);

  const [loading, setLoading] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  // Save favourites whenever they change
  useEffect(() => {
    localStorage.setItem(
      "cinescope-favorites",
      JSON.stringify(favorites)
    );
  }, [favorites]);

  // Search movies
  const searchMovies = async (searchTerm, currentPage = 1) => {
    if (!searchTerm.trim()) {
      setMovies([]);
      setTotalResults(0);
      setHasSearched(false);
      setError("");
      return;
    }

    if (!API_KEY || API_KEY === "PASTE_YOUR_API_KEY_HERE") {
      setError("Please add your OMDb API key in the .env file.");
      return;
    }

    setLoading(true);
    setError("");
    setHasSearched(true);

    try {
      const response = await axios.get(API_URL, {
        params: {
          apikey: API_KEY,
          s: searchTerm.trim(),
          type: "movie",
          page: currentPage,
        },
      });

      if (response.data.Response === "True") {
        setMovies(response.data.Search || []);
        setTotalResults(Number(response.data.totalResults) || 0);
      } else {
        setMovies([]);
        setTotalResults(0);
        setError(response.data.Error || "No movies found.");
      }
    } catch (err) {
      console.error("Movie search error:", err);
      setMovies([]);
      setTotalResults(0);
      setError("Something went wrong. Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  // Automatically search after the user stops typing
  useEffect(() => {
    if (!query.trim()) {
      setMovies([]);
      setTotalResults(0);
      setHasSearched(false);
      setError("");
      return;
    }

    const timer = setTimeout(() => {
      setPage(1);
      searchMovies(query, 1);
    }, 500);

    return () => clearTimeout(timer);
  }, [query]);

  // Switch between Discover and Watchlist
  const changeTab = (tab) => {
    setActiveTab(tab);
    setSelectedMovie(null);
    setError("");
  };

  // Toggle a movie in the watchlist
  const toggleFavorite = (movie) => {
    setFavorites((previous) => {
      const alreadySaved = previous.some(
        (item) => item.imdbID === movie.imdbID
      );

      if (alreadySaved) {
        return previous.filter(
          (item) => item.imdbID !== movie.imdbID
        );
      }

      return [...previous, movie];
    });
  };

  // Check whether a movie is saved
  const isFavorite = (movieId) => {
    return favorites.some((item) => item.imdbID === movieId);
  };

  // Open complete movie details
  const openMovie = async (movie) => {
    setDetailsLoading(true);
    setSelectedMovie({ ...movie, Plot: "" });

    try {
      const response = await axios.get(API_URL, {
        params: {
          apikey: API_KEY,
          i: movie.imdbID,
          plot: "full",
        },
      });

      if (response.data.Response === "True") {
        setSelectedMovie(response.data);
      } else {
        setError(response.data.Error || "Unable to load movie details.");
      }
    } catch (err) {
      console.error("Movie details error:", err);
      setError("Unable to load movie details.");
    } finally {
      setDetailsLoading(false);
    }
  };

  // Close details popup
  const closeMovie = () => {
    setSelectedMovie(null);
    setDetailsLoading(false);
  };

  // Change search page
  const changePage = (newPage) => {
    if (newPage < 1 || newPage > Math.ceil(totalResults / 10)) {
      return;
    }

    setPage(newPage);
    searchMovies(query, newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Search form submission
  const handleSearch = (event) => {
    event.preventDefault();

    if (!query.trim()) return;

    setActiveTab("discover");
    setPage(1);
    searchMovies(query, 1);
  };

  // Decide which movies should be displayed
  const displayedMovies =
    activeTab === "discover" ? movies : favorites;

  const totalPages = Math.ceil(totalResults / 10);

  return (
    <div className="app-shell">

      {/* NAVBAR */}
      <nav className="navbar">
        <div className="brand">
          <span className="brand-icon">C</span>
          <span>CineScope</span>
          <span className="brand-dot">.</span>
        </div>

        <div className="nav-links">
          <button
            type="button"
            className={`nav-button ${
              activeTab === "discover" ? "active" : ""
            }`}
            onClick={() => changeTab("discover")}
          >
            Discover
          </button>

          <button
            type="button"
            className={`nav-button ${
              activeTab === "favorites" ? "active" : ""
            }`}
            onClick={() => changeTab("favorites")}
          >
            Watchlist
            <span className="watchlist-count">
              {favorites.length}
            </span>
          </button>
        </div>
      </nav>

      {/* HERO SECTION */}
      <header className="hero">
        <div className="hero-content">
          <p className="hero-eyebrow">
            YOUR PERSONAL CINEMA
          </p>

          <h1 className="hero-title">
            Every film has a story.
            <br />
            <span>Find yours.</span>
          </h1>

          <p className="hero-description">
            Explore extraordinary movies, discover hidden gems,
            and keep your favourites close.
          </p>

          <form className="search-form" onSubmit={handleSearch}>
            <span className="search-icon">⌕</span>

            <input
              type="text"
              className="search-input"
              placeholder="Search for a movie..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />

            <button type="submit" className="search-button">
              Search
            </button>
          </form>
        </div>

        <div className="hero-decoration">
          <div className="hero-ring hero-ring-one"></div>
          <div className="hero-ring hero-ring-two"></div>
          <div className="hero-star">✦</div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="content-section">

        <div className="section-header">
          <div>
            <p className="section-eyebrow">
              {activeTab === "discover"
                ? "EXPLORE THE COLLECTION"
                : "YOUR PERSONAL COLLECTION"}
            </p>

            <h2 className="section-title">
              {activeTab === "discover"
                ? "Discover Movies"
                : "My Watchlist"}
            </h2>
          </div>

          <div className="tabs">
            <button
              type="button"
              className={`tab-button ${
                activeTab === "discover" ? "active" : ""
              }`}
              onClick={() => changeTab("discover")}
            >
              Discover
            </button>

            <button
              type="button"
              className={`tab-button ${
                activeTab === "favorites" ? "active" : ""
              }`}
              onClick={() => changeTab("favorites")}
            >
              Watchlist ({favorites.length})
            </button>
          </div>
        </div>

        {/* DISCOVER VIEW */}
        {activeTab === "discover" && (
          <section className="movie-section">

            {loading && (
              <div className="state-message">
                <div className="loading-spinner"></div>
                <p>Finding your next favourite film...</p>
              </div>
            )}

            {!loading && error && (
              <div className="state-message error-message">
                <h3>Something went wrong</h3>
                <p>{error}</p>
              </div>
            )}

            {!loading && !error && !hasSearched && (
              <div className="state-message">
                <div className="empty-icon">✦</div>
                <h3>Something wonderful awaits.</h3>
                <p>
                  Search for a movie above to explore its details.
                </p>
              </div>
            )}

            {!loading &&
              !error &&
              hasSearched &&
              movies.length === 0 && (
                <div className="state-message">
                  <div className="empty-icon">⌕</div>
                  <h3>No movies found.</h3>
                  <p>
                    Try another movie title and search again.
                  </p>
                </div>
              )}

            {!loading && movies.length > 0 && (
              <>
                <div className="movie-grid">
                  {movies.map((movie) => (
                    <MovieCard
                      key={movie.imdbID}
                      movie={movie}
                      favorite={isFavorite(movie.imdbID)}
                      onFavorite={toggleFavorite}
                      onOpen={openMovie}
                    />
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="pagination">
                    <button
                      type="button"
                      className="page-button"
                      disabled={page === 1}
                      onClick={() => changePage(page - 1)}
                    >
                      Previous
                    </button>

                    <span className="page-number">
                      Page {page} of {totalPages}
                    </span>

                    <button
                      type="button"
                      className="page-button"
                      disabled={page >= totalPages}
                      onClick={() => changePage(page + 1)}
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {/* WATCHLIST VIEW */}
        {activeTab === "favorites" && (
          <section className="movie-section">

            {favorites.length === 0 ? (
              <div className="state-message">
                <div className="empty-icon">♡</div>
                <h3>Your watchlist is waiting.</h3>
                <p>
                  Save movies you love and they will appear here.
                </p>

                <button
                  type="button"
                  className="search-button empty-action"
                  onClick={() => changeTab("discover")}
                >
                  Explore Movies
                </button>
              </div>
            ) : (
              <div className="movie-grid">
                {favorites.map((movie) => (
                  <MovieCard
                    key={movie.imdbID}
                    movie={movie}
                    favorite={true}
                    onFavorite={toggleFavorite}
                    onOpen={openMovie}
                  />
                ))}
              </div>
            )}
          </section>
        )}

      </main>

      {/* QUOTE SECTION */}
      <section className="quote-section">
        <p className="quote-mark">“</p>
        <p className="quote-text">
          Cinema is a mirror by which we often see ourselves.
        </p>
        <span className="quote-line"></span>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-brand">CineScope.</div>
        <p>Made for people who love stories.</p>
        <span>Powered by OMDb API</span>
      </footer>

      {/* MOVIE DETAILS MODAL */}
      {selectedMovie && (
        <div
          className="modal-backdrop"
          onClick={closeMovie}
        >
          <div
            className="movie-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              onClick={closeMovie}
              aria-label="Close movie details"
            >
              ×
            </button>

            {detailsLoading ? (
              <div className="state-message">
                <div className="loading-spinner"></div>
                <p>Loading movie details...</p>
              </div>
            ) : (
              <div className="modal-content">
                <div className="modal-poster">
                  <img
                    src={
                      selectedMovie.Poster &&
                      selectedMovie.Poster !== "N/A"
                        ? selectedMovie.Poster
                        : "https://placehold.co/400x600/191919/c9a96e?text=No+Poster"
                    }
                    alt={selectedMovie.Title}
                  />
                </div>

                <div className="modal-details">
                  <p className="modal-eyebrow">
                    {selectedMovie.Type || "MOVIE"}
                  </p>

                  <h2>{selectedMovie.Title}</h2>

                  <div className="modal-meta">
                    <span>{selectedMovie.Year}</span>
                    <span>{selectedMovie.Rated}</span>
                    <span>{selectedMovie.Runtime}</span>
                  </div>

                  <p className="modal-plot">
                    {selectedMovie.Plot || "No plot available."}
                  </p>

                  <div className="detail-row">
                    <strong>Genre</strong>
                    <span>{selectedMovie.Genre || "N/A"}</span>
                  </div>

                  <div className="detail-row">
                    <strong>Director</strong>
                    <span>{selectedMovie.Director || "N/A"}</span>
                  </div>

                  <div className="detail-row">
                    <strong>Actors</strong>
                    <span>{selectedMovie.Actors || "N/A"}</span>
                  </div>

                  <div className="detail-row">
                    <strong>Released</strong>
                    <span>{selectedMovie.Released || "N/A"}</span>
                  </div>

                  <div className="detail-row">
                    <strong>Language</strong>
                    <span>{selectedMovie.Language || "N/A"}</span>
                  </div>

                  <div className="detail-rating">
                    <span>IMDb Rating</span>
                    <strong>
                      {selectedMovie.imdbRating &&
                      selectedMovie.imdbRating !== "N/A"
                        ? `${selectedMovie.imdbRating} / 10`
                        : "Not available"}
                    </strong>
                  </div>

                  <button
                    type="button"
                    className={`modal-favorite ${
                      isFavorite(selectedMovie.imdbID)
                        ? "saved"
                        : ""
                    }`}
                    onClick={() => toggleFavorite(selectedMovie)}
                  >
                    {isFavorite(selectedMovie.imdbID)
                      ? "♥  Remove from Watchlist"
                      : "♡  Add to Watchlist"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

// REUSABLE MOVIE CARD
function MovieCard({
  movie,
  favorite,
  onFavorite,
  onOpen,
}) {
  const poster =
    movie.Poster && movie.Poster !== "N/A"
      ? movie.Poster
      : "https://placehold.co/400x600/191919/c9a96e?text=No+Poster";

  return (
    <article className="movie-card">
      <div
        className="poster-wrapper"
        onClick={() => onOpen(movie)}
      >
        <img
          className="movie-poster"
          src={poster}
          alt={movie.Title}
          loading="lazy"
        />

        <div className="movie-overlay">
          <span>View Details</span>
        </div>

        <button
          type="button"
          className={`favorite-button ${
            favorite ? "favorited" : ""
          }`}
          aria-label={
            favorite
              ? "Remove from watchlist"
              : "Add to watchlist"
          }
          onClick={(event) => {
            event.stopPropagation();
            onFavorite(movie);
          }}
        >
          {favorite ? "♥" : "♡"}
        </button>
      </div>

      <div
        className="movie-info"
        onClick={() => onOpen(movie)}
      >
        <h3 className="movie-title">{movie.Title}</h3>

        <div className="movie-meta">
          <span>{movie.Year}</span>
          <span>{movie.Type}</span>
        </div>
      </div>
    </article>
  );
}

export default App;
