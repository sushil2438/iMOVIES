import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { FiFilter, FiSearch, FiClock, FiCalendar } from 'react-icons/fi';
import { FaStar } from 'react-icons/fa';
import { movieService } from '../services/movieService.js';
import { getErrorMessage } from '../services/api.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import AlertMessage from '../components/AlertMessage.jsx';
import { formatUtcDate, handlePosterError } from '../utils/formatters.js';

const GENRES = ['All', 'Action', 'Sci-Fi', 'Drama', 'Thriller', 'Comedy', 'Romance', 'Mystery', 'History', 'Crime', 'Adventure', 'Music'];
const LANGUAGES = ['All', 'English', 'Hindi', 'Tamil', 'Telugu', 'Japanese', 'Malayalam'];

const MoviesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [genre, setGenre] = useState(searchParams.get('genre') || 'All');
  const [language, setLanguage] = useState(searchParams.get('language') || 'All');
  const [minRating, setMinRating] = useState(searchParams.get('minRating') || '');
  const [status, setStatus] = useState(searchParams.get('status') || 'all');

  useEffect(() => {
    setSearch(searchParams.get('search') || '');
    setStatus(searchParams.get('status') || 'all');
  }, [searchParams]);

  useEffect(() => {
    const fetchFiltered = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await movieService.getAll({
          search: search || undefined,
          genre: genre !== 'All' ? genre : undefined,
          language: language !== 'All' ? language : undefined,
          minRating: minRating || undefined,
          status,
        });
        setMovies(data.movies || []);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    fetchFiltered();
  }, [search, genre, language, minRating, status]);

  const handleReset = () => {
    setSearch('');
    setGenre('All');
    setLanguage('All');
    setMinRating('');
    setStatus('all');
    setSearchParams({});
  };

  return (
    <div className="container py-5">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h1 className="h3 fw-bold text-white mb-1">Browse Movies</h1>
          <p className="text-secondary small mb-0">
            Filter by genre, language, rating, or release status
          </p>
        </div>
        <button type="button" className="btn btn-outline-secondary btn-sm" onClick={handleReset}>
          Reset Filters
        </button>
      </div>

      <div className="im-surface p-3 p-md-4 mb-4">
        <div className="row g-3">
          <div className="col-md-4">
            <label className="form-label small text-secondary">Search</label>
            <div className="input-group">
              <span className="input-group-text bg-dark border-secondary text-secondary">
                <FiSearch />
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Movie title or director..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="col-6 col-md-2">
            <label className="form-label small text-secondary">Genre</label>
            <select className="form-select" value={genre} onChange={(e) => setGenre(e.target.value)}>
              {GENRES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div className="col-6 col-md-2">
            <label className="form-label small text-secondary">Language</label>
            <select className="form-select" value={language} onChange={(e) => setLanguage(e.target.value)}>
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          <div className="col-6 col-md-2">
            <label className="form-label small text-secondary">Min Rating</label>
            <select className="form-select" value={minRating} onChange={(e) => setMinRating(e.target.value)}>
              <option value="">Any Rating</option>
              <option value="8.5">8.5+ Stars</option>
              <option value="8">8.0+ Stars</option>
              <option value="7">7.0+ Stars</option>
            </select>
          </div>

          <div className="col-6 col-md-2">
            <label className="form-label small text-secondary">Status</label>
            <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="all">All Movies</option>
              <option value="now_showing">Now Showing</option>
              <option value="upcoming">Upcoming</option>
            </select>
          </div>
        </div>
      </div>

      {error && <AlertMessage type="danger" message={error} />}

      {loading ? (
        <LoadingSpinner message="Finding movies..." />
      ) : movies.length === 0 ? (
        <div className="im-surface p-5 text-center">
          <FiFilter size={32} className="text-secondary mb-3" />
          <h5 className="text-white">No movies match your filters</h5>
          <p className="text-secondary small mb-3">Try clearing filters or searching a different keyword.</p>
          <button type="button" className="btn btn-imovies btn-sm" onClick={handleReset}>
            Show All Movies
          </button>
        </div>
      ) : (
        <div className="row g-4">
          {movies.map((movie) => (
            <div className="col-md-6" key={movie._id}>
              <div className="im-surface p-3 h-100 d-flex flex-column flex-sm-row gap-3">
                <Link to={`/movies/${movie._id}`} className="flex-shrink-0">
                  <img
                    src={movie.posterUrl}
                    alt={movie.title}
                    className="rounded"
                    style={{ width: '130px', height: '195px', objectFit: 'cover' }}
                    onError={handlePosterError}
                  />
                </Link>

                <div className="d-flex flex-column flex-grow-1">
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <Link to={`/movies/${movie._id}`} className="text-white fw-bold h5 mb-1">
                      {movie.title}
                    </Link>
                    <span className="badge bg-dark border border-secondary d-inline-flex align-items-center gap-1">
                      <FaStar color="#f5c518" size={11} /> {Number(movie.rating || 0).toFixed(1)}
                    </span>
                  </div>

                  <div className="d-flex flex-wrap gap-2 small text-secondary mb-2">
                    <span>{movie.language}</span>
                    <span>&bull;</span>
                    <span className="d-inline-flex align-items-center gap-1">
                      <FiClock size={12} /> {movie.duration}m
                    </span>
                    <span>&bull;</span>
                    <span className="d-inline-flex align-items-center gap-1">
                      <FiCalendar size={12} /> {formatUtcDate(movie.releaseDate)}
                    </span>
                  </div>

                  <div className="d-flex flex-wrap gap-1 mb-2">
                    {movie.genre?.map((g) => (
                      <span key={g} className="badge bg-dark border border-secondary text-secondary fw-normal">
                        {g}
                      </span>
                    ))}
                  </div>

                  <p
                    className="text-secondary small mb-3"
                    style={{
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {movie.description}
                  </p>

                  <div className="mt-auto">
                    <Link to={`/movies/${movie._id}`} className="btn btn-imovies btn-sm px-3">
                      {movie.status === 'upcoming' ? 'View Details' : 'Book Tickets'}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MoviesPage;
