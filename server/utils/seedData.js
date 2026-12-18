import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import env from '../config/env.js';
import User from '../models/User.js';
import Movie from '../models/Movie.js';
import Theater from '../models/Theater.js';
import Show from '../models/Show.js';
import Seat from '../models/Seat.js';
import { buildSeatsForShow } from './seatGenerator.js';

const sampleMovies = [
  {
    title: 'Eclipse Horizon',
    description:
      'When an orbital relay goes dark above the Pacific, a retired flight commander and a rogue astrophysicist must navigate a fractured station before Earth loses its communications grid forever.',
    genre: ['Sci-Fi', 'Thriller', 'Action'],
    language: 'English',
    duration: 148,
    cast: ['Arjun Rao', 'Elena Vance', 'Marcus Thorne', 'Kenji Sato'],
    director: 'Vikramaditya Sen',
    releaseDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    posterUrl:
      'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80',
    bannerUrl:
      'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1400&q=80',
    trailerUrl: 'https://www.youtube.com/watch?v=zSWdZVtXT7E',
    rating: 8.9,
    certificate: 'UA',
    status: 'now_showing',
    isFeatured: true,
    isTrending: true,
  },
  {
    title: 'The Last Monsoon',
    description:
      'Set in coastal Kerala, a fiercely loyal harbor pilot confronts corporate greed and rising storms to save his village port and reunite with his estranged daughter.',
    genre: ['Drama', 'Action'],
    language: 'Hindi',
    duration: 136,
    cast: ['Kabir Malhotra', 'Meera Nair', 'Rohan Deshmukh'],
    director: 'Ananya Menon',
    releaseDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    posterUrl:
      'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=600&q=80',
    bannerUrl:
      'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1400&q=80',
    trailerUrl: 'https://www.youtube.com/watch?v=EXeTwQWrcwY',
    rating: 8.6,
    certificate: 'UA',
    status: 'now_showing',
    isFeatured: true,
    isTrending: true,
  },
  {
    title: 'Velvet Alibi',
    description:
      'A sharp-witted defense attorney takes on an impossible locked-room murder case inside a luxury Mumbai heritage hotel where every guest has a motive.',
    genre: ['Mystery', 'Thriller', 'Crime'],
    language: 'English',
    duration: 129,
    cast: ['Clara Sterling', 'Devansh Kapoor', 'Nadia Mirza'],
    director: 'Siddharth Roy',
    releaseDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    posterUrl:
      'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=600&q=80',
    bannerUrl:
      'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=1400&q=80',
    trailerUrl: 'https://www.youtube.com/watch?v=8g18jFHCLXk',
    rating: 8.4,
    certificate: 'UA',
    status: 'now_showing',
    isFeatured: false,
    isTrending: true,
  },
  {
    title: 'Neon Drift: Tokyo',
    description:
      'Underground street racers in Shibuya are pulled into an international heist syndicate when a prototype electric hypercar vanishes off the docks.',
    genre: ['Action', 'Adventure'],
    language: 'Japanese',
    duration: 124,
    cast: ['Haruto Takahashi', 'Sora Hayashi', 'Liam Brooks'],
    director: 'Renji Kobayashi',
    releaseDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    posterUrl:
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
    bannerUrl:
      'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1400&q=80',
    trailerUrl: 'https://www.youtube.com/watch?v=zyYgDtY2AMY',
    rating: 8.1,
    certificate: 'UA',
    status: 'now_showing',
    isFeatured: true,
    isTrending: false,
  },
  {
    title: 'Letters From Shimla',
    description:
      'Two strangers exchanging misdelivered postcards across mountain towns discover an unexpected bond spanning forty years of memories.',
    genre: ['Romance', 'Drama'],
    language: 'Hindi',
    duration: 118,
    cast: ['Ishaan Verma', 'Tara Chatterjee'],
    director: 'Meghna Bose',
    releaseDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
    posterUrl:
      'https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?auto=format&fit=crop&w=600&q=80',
    bannerUrl:
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1400&q=80',
    trailerUrl: 'https://www.youtube.com/watch?v=0pdqf4P9MB8',
    rating: 7.9,
    certificate: 'U',
    status: 'now_showing',
    isFeatured: false,
    isTrending: false,
  },
  {
    title: 'Crimson Dynasty',
    description:
      'An epic historical saga chronicling a forgotten maritime empire defending its spice routes against invading fleets.',
    genre: ['History', 'Action', 'Drama'],
    language: 'Tamil',
    duration: 162,
    cast: ['Vikram Sethu', 'Aishwarya Iyer', 'Prakash Menon'],
    director: 'Karthik Subramanian',
    releaseDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
    posterUrl:
      'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=600&q=80',
    bannerUrl:
      'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1400&q=80',
    trailerUrl: 'https://www.youtube.com/watch?v=YoHD9XEInc0',
    rating: 8.7,
    certificate: 'UA',
    status: 'upcoming',
    isFeatured: false,
    isTrending: true,
  },
  {
    title: 'Starlight Symphony',
    description:
      'A gifted street violinist with fading hearing teams up with an eccentric sound engineer to stage one unforgettable concert.',
    genre: ['Drama', 'Music'],
    language: 'English',
    duration: 115,
    cast: ['Noah Bennett', 'Zoe Alvarez'],
    director: 'Hannah Lin',
    releaseDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
    posterUrl:
      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
    bannerUrl:
      'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1400&q=80',
    trailerUrl: 'https://www.youtube.com/watch?v=0pdqf4P9MB8',
    rating: 8.3,
    certificate: 'U',
    status: 'upcoming',
    isFeatured: false,
    isTrending: false,
  },
  {
    title: 'The Midnight Laugh Club',
    description:
      'Four struggling stand-up comedians accidentally book the same cross-country tour van and turn every disaster into viral gold.',
    genre: ['Comedy'],
    language: 'Hindi',
    duration: 122,
    cast: ['Raghav Joshi', 'Simran Gill', 'Kunal Shah', 'Maya Kulkarni'],
    director: 'Farhan Qureshi',
    releaseDate: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
    posterUrl:
      'https://images.unsplash.com/photo-1527224857830-43a7acc85260?auto=format&fit=crop&w=600&q=80',
    bannerUrl:
      'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=1400&q=80',
    trailerUrl: 'https://www.youtube.com/watch?v=EXeTwQWrcwY',
    rating: 7.7,
    certificate: 'UA',
    status: 'now_showing',
    isFeatured: false,
    isTrending: false,
  },
];

const sampleTheaters = [
  {
    name: 'PVR Icon: Phoenix Palladium',
    city: 'Mumbai',
    address: 'Lower Parel, Senapati Bapat Marg, Mumbai 400013',
    facilities: ['Dolby Atmos', 'IMAX Laser', 'Recliner Lounges', 'M-Ticket', 'Gourmet Food'],
    screens: [
      { name: 'Screen 1 (IMAX)', rows: 8, seatsPerRow: 12, soundSystem: 'Dolby Atmos', screenType: 'IMAX 3D' },
      { name: 'Screen 2 (Luxe)', rows: 7, seatsPerRow: 10, soundSystem: 'DTS:X', screenType: '2D Laser' },
    ],
  },
  {
    name: 'INOX Megaplex: Inorbit Mall',
    city: 'Bengaluru',
    address: 'Whitefield Main Road, EPIP Zone, Bengaluru 560066',
    facilities: ['4K Laser', 'Dolby Atmos', 'M-Ticket', 'Valet Parking'],
    screens: [
      { name: 'Audi 1', rows: 8, seatsPerRow: 12, soundSystem: 'Dolby Atmos', screenType: '2D / 3D' },
      { name: 'Audi 2', rows: 6, seatsPerRow: 10, soundSystem: 'Dolby 7.1', screenType: '2D' },
    ],
  },
  {
    name: 'Cinepolis: DLF Avenue',
    city: 'Delhi',
    address: 'Saket District Centre, New Delhi 110017',
    facilities: ['4DX', 'Dolby Atmos', 'M-Ticket', 'Wheelchair Accessible'],
    screens: [
      { name: 'Screen 1', rows: 8, seatsPerRow: 12, soundSystem: 'Dolby Atmos', screenType: '2D Laser' },
    ],
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('Seeding iMovies database...');

    let admin = await User.findOne({ email: env.seedAdminEmail });
    if (!admin) {
      admin = await User.create({
        fullName: 'iMovies Admin',
        email: env.seedAdminEmail,
        phone: '+91 9876500001',
        password: env.seedAdminPassword,
        role: 'admin',
        city: 'Mumbai',
      });
      console.log(`Created Admin user: ${admin.email}`);
    } else {
      console.log(`Admin user already exists: ${admin.email}`);
    }

    const demoEmail = 'demo@imovies.com';
    let demoUser = await User.findOne({ email: demoEmail });
    if (!demoUser) {
      demoUser = await User.create({
        fullName: 'Aarav Sharma',
        email: demoEmail,
        phone: '+91 9876543210',
        password: 'User@1234',
        role: 'user',
        city: 'Mumbai',
      });
      console.log(`Created Demo user: ${demoUser.email} (Password: User@1234)`);
    }

    let movies = await Movie.find();
    if (movies.length === 0) {
      movies = await Movie.insertMany(sampleMovies);
      console.log(`Seeded ${movies.length} movies.`);
    }

    let theaters = await Theater.find();
    if (theaters.length === 0) {
      theaters = await Theater.insertMany(sampleTheaters);
      console.log(`Seeded ${theaters.length} theaters.`);
    }

    const existingShowsCount = await Show.countDocuments();
    if (existingShowsCount === 0) {
      const nowShowingMovies = movies.filter((m) => m.status === 'now_showing');
      const showTimes = ['10:30 AM', '02:15 PM', '06:30 PM', '09:45 PM'];
      let createdShowCount = 0;

      for (let dayOffset = 0; dayOffset < 3; dayOffset++) {
        const showDate = new Date();
        showDate.setUTCHours(0, 0, 0, 0);
        showDate.setUTCDate(showDate.getUTCDate() + dayOffset);

        for (let mIdx = 0; mIdx < nowShowingMovies.length; mIdx++) {
          const movie = nowShowingMovies[mIdx];
          for (let tIdx = 0; tIdx < theaters.length; tIdx++) {
            const theater = theaters[tIdx];
            const screen = theater.screens[mIdx % theater.screens.length];
            const timeSlots = [
              showTimes[(mIdx + tIdx) % showTimes.length],
              showTimes[(mIdx + tIdx + 2) % showTimes.length],
            ];

            for (const showTime of timeSlots) {
              const pricing = { regular: 220, premium: 340, recliner: 560 };

              const show = await Show.create({
                movie: movie._id,
                theater: theater._id,
                screenName: screen.name,
                showDate,
                showTime,
                language: movie.language,
                format: screen.screenType.includes('IMAX') ? 'IMAX 3D' : '2D',
                pricing,
                totalSeats: screen.totalSeats,
              });

              const seatDocs = buildSeatsForShow({
                showId: show._id,
                rows: screen.rows,
                seatsPerRow: screen.seatsPerRow,
                pricing,
              });

              await Seat.insertMany(seatDocs);
              createdShowCount += 1;
            }
          }
        }
      }

      console.log(`Seeded ${createdShowCount} shows with generated seat maps.`);
    }

    console.log('Seed completed successfully.');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

seedDatabase();
