import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaStar } from 'react-icons/fa';
import { FiPlay, FiCalendar, FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const HeroBanner = ({ featuredMovies = [] }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (featuredMovies.length <= 1) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % featuredMovies.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [featuredMovies.length]);

  if (!featuredMovies.length) {
    return null;
  }

  const movie = featuredMovies[activeIndex] || featuredMovies[0];
  const bgImage = movie.bannerUrl || movie.posterUrl;

  return (
    <section
      className="im-hero"
      style={{
        backgroundImage: `url("${bgImage}")`,
      }}
    >
      <div className="im-hero-overlay" />

      <div className="container py-5 im-hero-content">
        <div className="row align-items-end">
          <div className="col-lg-8">
            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
              <span className="badge bg-danger px-3 py-2 text-uppercase">Featured</span>
              <span className="badge bg-dark border border-secondary px-2 py-2">
                {movie.certificate || 'UA'}
              </span>
              <span className="badge bg-dark border border-secondary px-2 py-2 d-inline-flex align-items-center gap-1">
                <FaStar color="#f5c518" size={12} /> {Number(movie.rating || 0).toFixed(1)}
              </span>
              <span className="text-light small ms-1">
                {movie.language} &bull; {movie.duration} mins
              </span>
            </div>

            <h1 className="display-5 fw-bold text-white mb-3">{movie.title}</h1>
            <p
              className="text-light opacity-75 mb-4"
              style={{ maxWidth: '640px', lineHeight: 1.6 }}
            >
              {movie.description}
            </p>

            <div className="d-flex flex-wrap gap-3">
              <Link to={`/movies/${movie._id}`} className="btn btn-imovies btn-lg px-4">
                <FiCalendar className="me-2" /> Book Tickets
              </Link>
              {movie.trailerUrl && (
                <a
                  href={movie.trailerUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline-light btn-lg px-4"
                >
                  <FiPlay className="me-2" /> Watch Trailer
                </a>
              )}
            </div>
          </div>

          {featuredMovies.length > 1 && (
            <div className="col-lg-4 d-flex justify-content-lg-end align-items-center gap-2 mt-4 mt-lg-0">
              <button
                type="button"
                className="btn btn-dark border-secondary btn-sm rounded-circle p-2"
                aria-label="Previous featured movie"
                onClick={() =>
                  setActiveIndex((prev) => (prev - 1 + featuredMovies.length) % featuredMovies.length)
                }
              >
                <FiChevronLeft size={18} />
              </button>
              <span className="small text-secondary mx-1">
                {activeIndex + 1} / {featuredMovies.length}
              </span>
              <button
                type="button"
                className="btn btn-dark border-secondary btn-sm rounded-circle p-2"
                aria-label="Next featured movie"
                onClick={() => setActiveIndex((prev) => (prev + 1) % featuredMovies.length)}
              >
                <FiChevronRight size={18} />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default HeroBanner;
