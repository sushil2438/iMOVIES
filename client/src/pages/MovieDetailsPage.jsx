import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FaStar, FaHeart, FaRegHeart } from 'react-icons/fa';
import { FiClock, FiCalendar, FiMapPin, FiPlay, FiUser } from 'react-icons/fi';
import { movieService } from '../services/movieService.js';
import { showService } from '../services/showService.js';
import { reviewService } from '../services/reviewService.js';
import { userService } from '../services/userService.js';
import { getErrorMessage } from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import AlertMessage from '../components/AlertMessage.jsx';
import { formatUtcDate, handlePosterError, toDateKey } from '../utils/formatters.js';

const MovieDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const showtimesRef = useRef(null);

  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedCity, setSelectedCity] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');
  const [reviewErr, setReviewErr] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const loadDetails = async () => {
      setLoading(true);
      setError('');
      try {
        const [movieRes, showsRes, reviewsRes] = await Promise.all([
          movieService.getById(id),
          showService.getAll({ movie: id }),
          reviewService.getByMovie(id),
        ]);
        setMovie(movieRes.movie);
        const fetchedShows = showsRes.shows || [];
        setShows(fetchedShows);
        setReviews(reviewsRes.reviews || []);

        if (fetchedShows.length > 0) {
          const sortedDates = Array.from(
            new Set(fetchedShows.map((s) => toDateKey(s.showDate)))
          ).sort();
          setSelectedDate(sortedDates[0] || '');
        }

        if (isAuthenticated) {
          const favRes = await userService.getFavorites();
          const favIds = (favRes.favorites || []).map((f) => f._id);
          setIsFavorite(favIds.includes(id));
        }
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    loadDetails();
  }, [id, isAuthenticated]);

  const availableDates = useMemo(() => {
    const dateSet = new Set(shows.map((s) => toDateKey(s.showDate)));
    return Array.from(dateSet).sort();
  }, [shows]);

  const cities = useMemo(() => {
    const set = new Set(shows.map((s) => s.theater?.city).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [shows]);

  const theatersWithShows = useMemo(() => {
    const filtered = shows.filter((s) => {
      const dateStr = toDateKey(s.showDate);
      const matchDate = !selectedDate || dateStr === selectedDate;
      const matchCity = selectedCity === 'All' || s.theater?.city === selectedCity;
      return matchDate && matchCity;
    });

    const map = new Map();
    filtered.forEach((show) => {
      if (!show.theater) return;
      const tId = show.theater._id;
      if (!map.has(tId)) {
        map.set(tId, {
          theater: show.theater,
          shows: [],
        });
      }
      map.get(tId).shows.push(show);
    });

    return Array.from(map.values());
  }, [shows, selectedDate, selectedCity]);

  const handleToggleFavorite = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      const res = await userService.toggleFavorite(id);
      setIsFavorite(res.isFavorite);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewMsg('');
    setReviewErr('');
    setSubmittingReview(true);
    try {
      await reviewService.submit({ movieId: id, rating, comment });
      const [reviewsRes, movieRes] = await Promise.all([
        reviewService.getByMovie(id),
        movieService.getById(id),
      ]);
      setReviews(reviewsRes.reviews || []);
      setMovie(movieRes.movie);
      setComment('');
      setReviewMsg('Thank you! Your review has been published.');
    } catch (err) {
      setReviewErr(getErrorMessage(err));
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading movie details..." />;
  }

  if (error || !movie) {
    return (
      <div className="container py-5">
        <AlertMessage type="danger" message={error || 'Movie not found.'} />
        <Link to="/movies" className="btn btn-outline-light btn-sm">
          Back to Movies
        </Link>
      </div>
    );
  }

  return (
    <div>
      <section
        className="py-5 border-bottom border-secondary border-opacity-25"
        style={{
          backgroundImage: `linear-gradient(to right, rgba(11,12,16,0.96) 40%, rgba(11,12,16,0.82)), url("${
            movie.bannerUrl || movie.posterUrl
          }")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="container">
          <div className="row g-4 align-items-center">
            <div className="col-md-4 col-lg-3 text-center text-md-start">
              <img
                src={movie.posterUrl}
                alt={movie.title}
                className="img-fluid rounded-3 shadow-lg border border-secondary border-opacity-25"
                style={{ maxHeight: '390px', objectFit: 'cover' }}
                onError={handlePosterError}
              />
            </div>

            <div className="col-md-8 col-lg-9">
              <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                <span className="badge bg-danger px-3 py-2 text-uppercase">
                  {movie.status === 'upcoming' ? 'Upcoming' : 'Now Showing'}
                </span>
                <span className="badge bg-dark border border-secondary px-2 py-2">
                  {movie.certificate || 'UA'}
                </span>
                <span className="badge bg-dark border border-secondary px-2 py-2 d-inline-flex align-items-center gap-1">
                  <FaStar color="#f5c518" size={13} /> {Number(movie.rating || 0).toFixed(1)}/10
                </span>
                {movie.reviewCount > 0 && (
                  <span className="small text-secondary">
                    ({movie.averageUserRating}/5 from {movie.reviewCount} user reviews)
                  </span>
                )}
              </div>

              <h1 className="display-5 fw-bold text-white mb-2">{movie.title}</h1>

              <div className="d-flex flex-wrap gap-3 text-light opacity-75 small mb-3">
                <span>{movie.language}</span>
                <span>&bull;</span>
                <span className="d-inline-flex align-items-center gap-1">
                  <FiClock /> {movie.duration} mins
                </span>
                <span>&bull;</span>
                <span className="d-inline-flex align-items-center gap-1">
                  <FiCalendar /> Release: {formatUtcDate(movie.releaseDate)}
                </span>
              </div>

              <div className="d-flex flex-wrap gap-2 mb-3">
                {movie.genre?.map((g) => (
                  <span key={g} className="badge bg-dark border border-secondary fw-normal px-3 py-2">
                    {g}
                  </span>
                ))}
              </div>

              <p className="text-light opacity-75 mb-4" style={{ maxWidth: '720px', lineHeight: 1.65 }}>
                {movie.description}
              </p>

              <div className="row g-2 mb-4 small">
                <div className="col-sm-6">
                  <span className="text-secondary">Director: </span>
                  <span className="text-white fw-semibold">{movie.director}</span>
                </div>
                <div className="col-sm-6">
                  <span className="text-secondary">Cast: </span>
                  <span className="text-white">
                    {movie.cast?.length ? movie.cast.join(', ') : 'TBA'}
                  </span>
                </div>
              </div>

              <div className="d-flex flex-wrap gap-3">
                <button
                  type="button"
                  className="btn btn-imovies btn-lg px-4"
                  onClick={() => showtimesRef.current?.scrollIntoView({ behavior: 'smooth' })}
                >
                  Book Tickets
                </button>
                {movie.trailerUrl && (
                  <a
                    href={movie.trailerUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-outline-light btn-lg px-4"
                  >
                    <FiPlay className="me-2" /> Trailer
                  </a>
                )}
                <button
                  type="button"
                  className="btn btn-dark border-secondary btn-lg px-3"
                  onClick={handleToggleFavorite}
                  title={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
                >
                  {isFavorite ? <FaHeart color="#e50914" /> : <FaRegHeart />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container py-5">
        <section ref={showtimesRef} className="mb-5">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
            <div>
              <h2 className="h4 fw-bold text-white mb-1">Select Theater &amp; Showtime</h2>
              <p className="text-secondary small mb-0">
                Choose a date and cinema to pick your seats
              </p>
            </div>

            {cities.length > 1 && (
              <div className="d-flex align-items-center gap-2">
                <span className="small text-secondary">City:</span>
                <select
                  className="form-select form-select-sm"
                  style={{ width: '160px' }}
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                >
                  {cities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {availableDates.length > 0 && (
            <div className="d-flex flex-wrap gap-2 mb-4">
              {availableDates.map((d) => {
                const label = formatUtcDate(`${d}T00:00:00.000Z`, {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                });
                return (
                  <button
                    key={d}
                    type="button"
                    className={`im-pill-btn ${selectedDate === d ? 'active' : ''}`}
                    onClick={() => setSelectedDate(d)}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}

          {theatersWithShows.length === 0 ? (
            <div className="im-surface p-4 text-center text-secondary">
              No scheduled showtimes found for this movie yet. Check back soon or explore other movies.
            </div>
          ) : (
            <div className="d-flex flex-column gap-3">
              {theatersWithShows.map(({ theater, shows: theaterShows }) => (
                <div key={theater._id} className="im-surface p-4">
                  <div className="d-flex flex-column flex-md-row justify-content-between gap-3">
                    <div>
                      <h5 className="text-white fw-bold mb-1">{theater.name}</h5>
                      <div className="small text-secondary d-flex align-items-center gap-1 mb-2">
                        <FiMapPin size={13} /> {theater.address}, {theater.city}
                      </div>
                      <div className="d-flex flex-wrap gap-1">
                        {theater.facilities?.map((fac) => (
                          <span key={fac} className="badge bg-dark border border-secondary text-secondary fw-normal">
                            {fac}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="d-flex flex-wrap align-items-center gap-2">
                      {theaterShows.map((show) => {
                        const soldOut = show.availableSeats === 0;
                        return (
                          <Link
                            key={show._id}
                            to={soldOut ? '#' : `/shows/${show._id}/seats`}
                            className={`btn btn-sm px-3 py-2 text-start ${
                              soldOut
                                ? 'btn-outline-secondary disabled'
                                : 'btn-outline-success'
                            }`}
                          >
                            <div className="fw-bold">{show.showTime}</div>
                            <div style={{ fontSize: '0.7rem' }}>
                              {show.format} &bull;{' '}
                              {soldOut ? 'Sold Out' : `${show.availableSeats} seats`}
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="h4 fw-bold text-white mb-4">Audience Reviews &amp; Ratings</h2>

          <div className="row g-4">
            <div className="col-lg-5">
              <div className="im-surface p-4">
                <h5 className="text-white fw-semibold mb-3">Write a Review</h5>
                {!isAuthenticated ? (
                  <p className="text-secondary small mb-0">
                    Please <Link to="/login" className="text-danger">sign in</Link> to rate and
                    review this movie.
                  </p>
                ) : (
                  <form onSubmit={handleReviewSubmit}>
                    {reviewMsg && <AlertMessage type="success" message={reviewMsg} />}
                    {reviewErr && <AlertMessage type="danger" message={reviewErr} />}

                    <div className="mb-3">
                      <label className="form-label small text-secondary">Rating (1 to 5 Stars)</label>
                      <select
                        className="form-select"
                        value={rating}
                        onChange={(e) => setRating(Number(e.target.value))}
                      >
                        <option value={5}>5 - Outstanding</option>
                        <option value={4}>4 - Very Good</option>
                        <option value={3}>3 - Good</option>
                        <option value={2}>2 - Average</option>
                        <option value={1}>1 - Poor</option>
                      </select>
                    </div>

                    <div className="mb-3">
                      <label className="form-label small text-secondary">Your Review</label>
                      <textarea
                        className="form-control"
                        rows="3"
                        required
                        minLength={5}
                        placeholder="Share your thoughts about the story, acting, and cinematography..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                      />
                    </div>

                    <button
                      type="submit"
                      className="btn btn-imovies btn-sm px-4"
                      disabled={submittingReview}
                    >
                      {submittingReview ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </form>
                )}
              </div>
            </div>

            <div className="col-lg-7">
              {reviews.length === 0 ? (
                <div className="im-surface p-4 text-secondary text-center">
                  No reviews yet. Be the first to review {movie.title}!
                </div>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {reviews.map((rev) => (
                    <div key={rev._id} className="im-surface p-3">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <div className="d-flex align-items-center gap-2">
                          <FiUser className="text-secondary" />
                          <span className="fw-semibold text-white small">
                            {rev.user?.fullName || 'Movie Fan'}
                          </span>
                        </div>
                        <span className="badge bg-dark border border-secondary d-inline-flex align-items-center gap-1">
                          <FaStar color="#f5c518" size={11} /> {rev.rating}/5
                        </span>
                      </div>
                      <p className="text-light opacity-75 small mb-1">{rev.comment}</p>
                      <div className="text-secondary" style={{ fontSize: '0.72rem' }}>
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default MovieDetailsPage;
