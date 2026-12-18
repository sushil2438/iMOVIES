import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaStar } from 'react-icons/fa';
import { FiClock } from 'react-icons/fi';
import { FALLBACK_POSTER } from '../utils/formatters.js';

const MovieCard = ({ movie }) => {
  const [imgSrc, setImgSrc] = useState(movie.posterUrl || FALLBACK_POSTER);

  const statusBadge =
    movie.status === 'upcoming'
      ? { label: 'Upcoming', cls: 'bg-warning text-dark' }
      : movie.status === 'now_showing'
      ? { label: 'Now Showing', cls: 'bg-danger text-white' }
      : null;

  return (
    <Link to={`/movies/${movie._id}`} className="text-decoration-none">
      <article className="im-movie-card">
        <div className="im-poster-wrapper">
          <img
            src={imgSrc}
            alt={movie.title}
            loading="lazy"
            onError={() => setImgSrc(FALLBACK_POSTER)}
          />
          <div className="im-rating-pill">
            <FaStar color="#f5c518" size={12} />
            <span>{Number(movie.rating || 0).toFixed(1)}/10</span>
          </div>
          {statusBadge && (
            <span className={`im-status-badge ${statusBadge.cls}`}>{statusBadge.label}</span>
          )}
        </div>

        <div className="p-3 d-flex flex-column flex-grow-1">
          <h6 className="text-white fw-bold mb-1 text-truncate" title={movie.title}>
            {movie.title}
          </h6>
          <div className="text-secondary small mb-2 text-truncate">
            {Array.isArray(movie.genre) ? movie.genre.slice(0, 2).join(' • ') : movie.genre}
          </div>

          <div className="mt-auto d-flex align-items-center justify-content-between pt-2 border-top border-secondary border-opacity-25 small text-secondary">
            <span>{movie.language}</span>
            <span className="d-inline-flex align-items-center gap-1">
              <FiClock size={12} /> {movie.duration}m
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
};

export default MovieCard;
