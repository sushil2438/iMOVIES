import React, { useEffect, useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiArrowRight, FiTrendingUp, FiCalendar, FiFilm, FiSearch } from 'react-icons/fi';
import { movieService } from '../services/movieService.js';
import { getErrorMessage } from '../services/api.js';
import HeroBanner from '../components/HeroBanner.jsx';
import MovieCard from '../components/MovieCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import AlertMessage from '../components/AlertMessage.jsx';

const CATEGORIES = ['All', 'Action', 'Sci-Fi', 'Drama', 'Thriller', 'Comedy', 'Romance', 'Mystery'];

const HomePage = () => {
  const [movies, setMovies] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [quickSearch, setQuickSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const data = await movieService.getAll({ status: 'all' });
        setMovies(data.movies || []);
      } catch (err) {
        setError(getErrorMessage(err, 'Unable to load movies right now.'));
      } finally {
        setLoading(false);
      }
    };
    fetchMovies();
  }, []);

  const featuredMovies = useMemo(() => {
    const featured = movies.filter((m) => m.isFeatured && m.status !== 'archived');
    return featured.length > 0 ? featured : movies.slice(0, 3);
  }, [movies]);

  const filteredByCategory = useMemo(() => {
    if (selectedCategory === 'All') return movies;
    return movies.filter((m) =>
      Array.isArray(m.genre)
        ? m.genre.some((g) => g.toLowerCase() === selectedCategory.toLowerCase())
        : false
    );
  }, [movies, selectedCategory]);

  const nowShowing = useMemo(
    () => filteredByCategory.filter((m) => m.status === 'now_showing'),
    [filteredByCategory]
  );

  const trendingMovies = useMemo(
    () => movies.filter((m) => m.isTrending && m.status !== 'archived'),
    [movies]
  );

  const upcomingMovies = useMemo(
    () => movies.filter((m) => m.status === 'upcoming'),
    [movies]
  );

  const handleQuickSearch = (e) => {
    e.preventDefault();
    if (quickSearch.trim()) {
      navigate(`/movies?search=${encodeURIComponent(quickSearch.trim())}`);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading iMovies..." />;
  }

  return (
    <div>
      <HeroBanner featuredMovies={featuredMovies} />

      <div className="container py-5">
        {error && <AlertMessage type="danger" message={error} />}

        <div className="im-surface p-3 p-md-4 mb-5">
          <div className="row g-3 align-items-center">
            <div className="col-lg-5">
              <form onSubmit={handleQuickSearch} className="input-group">
                <span className="input-group-text bg-dark border-secondary text-secondary">
                  <FiSearch />
                </span>
                <input
                  type="text"
                  className="form-control border-secondary"
                  placeholder="Find movies by title, cast, or director..."
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                />
                <button type="submit" className="btn btn-imovies px-3">
                  Search
                </button>
              </form>
            </div>
            <div className="col-lg-7">
              <div className="d-flex flex-wrap gap-2 justify-content-lg-end">
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    className={`im-pill-btn ${selectedCategory === category ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <section className="mb-5">
          <div className="d-flex align-items-center justify-content-between mb-4">
            <div>
              <h2 className="h4 fw-bold text-white mb-1 d-flex align-items-center gap-2">
                <FiFilm className="text-danger" /> Now Showing
              </h2>
              <p className="text-secondary small mb-0">
                Book seats for movies currently playing in cinemas
              </p>
            </div>
            <Link to="/movies?status=now_showing" className="text-danger small fw-semibold d-flex align-items-center gap-1">
              View All <FiArrowRight />
            </Link>
          </div>

          {nowShowing.length === 0 ? (
            <div className="im-surface p-4 text-center text-secondary">
              No movies currently showing for the selected category.
            </div>
          ) : (
            <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 g-4">
              {nowShowing.slice(0, 8).map((movie) => (
                <div className="col" key={movie._id}>
                  <MovieCard movie={movie} />
                </div>
              ))}
            </div>
          )}
        </section>

        {trendingMovies.length > 0 && (
          <section className="mb-5">
            <div className="d-flex align-items-center justify-content-between mb-4">
              <div>
                <h2 className="h4 fw-bold text-white mb-1 d-flex align-items-center gap-2">
                  <FiTrendingUp className="text-danger" /> Trending Movies
                </h2>
                <p className="text-secondary small mb-0">Most popular picks among moviegoers</p>
              </div>
              <Link to="/movies" className="text-danger small fw-semibold d-flex align-items-center gap-1">
                Explore <FiArrowRight />
              </Link>
            </div>

            <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 g-4">
              {trendingMovies.slice(0, 4).map((movie) => (
                <div className="col" key={movie._id}>
                  <MovieCard movie={movie} />
                </div>
              ))}
            </div>
          </section>
        )}

        {upcomingMovies.length > 0 && (
          <section>
            <div className="d-flex align-items-center justify-content-between mb-4">
              <div>
                <h2 className="h4 fw-bold text-white mb-1 d-flex align-items-center gap-2">
                  <FiCalendar className="text-warning" /> Upcoming Movies
                </h2>
                <p className="text-secondary small mb-0">Coming soon to theaters near you</p>
              </div>
              <Link to="/movies?status=upcoming" className="text-danger small fw-semibold d-flex align-items-center gap-1">
                See Schedule <FiArrowRight />
              </Link>
            </div>

            <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 g-4">
              {upcomingMovies.slice(0, 4).map((movie) => (
                <div className="col" key={movie._id}>
                  <MovieCard movie={movie} />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default HomePage;
