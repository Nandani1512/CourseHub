import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import { 
  HiOutlineAcademicCap, 
  HiOutlineUserGroup, 
  HiOutlineBookOpen, 
  HiOutlineStar,
  HiOutlineSearch,
  HiOutlineLightningBolt,
  HiOutlineColorSwatch,
  HiOutlineBriefcase,
  HiOutlineChartBar
} from 'react-icons/hi';
import { FiArrowRight, FiCheckCircle } from 'react-icons/fi';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';

const Home = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [popularCourses, setPopularCourses] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    // Fetch popular courses for the carousel
    const fetchCourses = async () => {
      try {
        const res = await API.get('/courses');
        // Just take the first few courses for popular section
        setPopularCourses(res.data.data.slice(0, 5));
      } catch (err) {
        console.error('Error fetching courses:', err);
      }
    };
    fetchCourses();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/courses?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <div className="home-page fade-in">
      {/* 1. Hero Split Section */}
      <section className="container">
        <div className="hero-split">
          <div className="hero-left">
            <div className="hero-badge" style={{ marginBottom: '16px', display: 'inline-flex', padding: '6px 12px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-full)', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              <HiOutlineStar style={{ marginRight: '6px', color: 'var(--accent-gold)' }} /> #1 Online Education Platform
            </div>
            <h1>
              Make Sustainable Futures,{' '}
              <span className="text-gradient">Best Digital Online Education!</span>
            </h1>
            <p className="subtitle">
              Through our interactive courses, we aim to bridge the skills gap, empower learners worldwide, and foster a love for lifelong learning.
            </p>
            
            <form className="hero-search-box" onSubmit={handleSearch}>
              <HiOutlineSearch size={24} color="var(--text-muted)" style={{ marginTop: '4px' }} />
              <input 
                type="text" 
                placeholder="What do you want to learn today?" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">Search Course</button>
            </form>
          </div>
          
          <div className="hero-right">
            <div className="hero-image-wrapper">
              <img 
                src="https://images.unsplash.com/photo-1516321497487-e288fb19713f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                alt="Student learning online" 
              />
              
              {/* Floating Cards */}
              <div className="float-card c-1">
                <div className="icon-box-sm bg-gold">
                  <HiOutlineAcademicCap />
                </div>
                <div>
                  <h4 style={{ margin: 0, fontSize: '1.1rem' }}>Over 10M+ Students</h4>
                  <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>We provide online learning worldwide.</p>
                </div>
              </div>

              <div className="float-card c-2">
                <div className="icon-box-sm bg-blue">
                  <HiOutlineBookOpen />
                </div>
                <div>
                  <h4 style={{ margin: 0, fontSize: '1.1rem' }}>4,500+ Online Courses</h4>
                  <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Explore diverse topics anytime.</p>
                </div>
              </div>

              <div className="float-card c-3">
                <div className="icon-box-sm bg-green">
                  <HiOutlineChartBar />
                </div>
                <div>
                  <h4 style={{ margin: 0, fontSize: '1.1rem' }}>Learning Chart</h4>
                  <div style={{ display: 'flex', gap: '4px', marginTop: '4px', alignItems: 'flex-end', height: '24px' }}>
                    <div style={{ width: '6px', height: '12px', background: 'var(--accent-gold)', borderRadius: '2px' }}></div>
                    <div style={{ width: '6px', height: '16px', background: 'var(--accent-gold)', borderRadius: '2px' }}></div>
                    <div style={{ width: '6px', height: '10px', background: '#e2e8f0', borderRadius: '2px' }}></div>
                    <div style={{ width: '6px', height: '24px', background: 'var(--accent-gold)', borderRadius: '2px' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Top Most Unique Category */}
      <section className="section bg-secondary">
        <div className="container">
          <div className="text-center">
            <span style={{ color: 'var(--accent-gold)', fontWeight: 600, letterSpacing: '1px', fontSize: '0.9rem', textTransform: 'uppercase' }}>Our Course Categories</span>
            <h2 style={{ marginTop: '8px' }}>Top Most Unique Category</h2>
          </div>
          
          <div className="category-grid">
            <div className="category-card" onClick={() => navigate('/courses?category=Web Development')}>
              <div className="category-icon"><HiOutlineLightningBolt /></div>
              <h4>Web Development</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '12px' }}>Comprehensive web design and development.</p>
            </div>
            
            <div className="category-card" onClick={() => navigate('/courses?category=Digital Marketing')}>
              <div className="category-icon"><HiOutlineChartBar /></div>
              <h4>Digital Marketing</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '12px' }}>Strategies to boost your online presence.</p>
            </div>
            
            <div className="category-card" onClick={() => navigate('/courses?category=Design')}>
              <div className="category-icon"><HiOutlineColorSwatch /></div>
              <h4>UI/UX Design</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '12px' }}>Design thinking and prototyping.</p>
            </div>
            
            <div className="category-card" onClick={() => navigate('/courses?category=Business')}>
              <div className="category-icon"><HiOutlineBriefcase /></div>
              <h4>Business Growth</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '12px' }}>Entrepreneurship and strategy.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Stats Banner */}
      <section className="stats-banner">
        <div className="container stats-grid">
          <div className="stat-box stagger-item">
            <h2>3.9k+</h2>
            <p>Successfully Trained</p>
          </div>
          <div className="stat-box stagger-item">
            <h2>15.8k+</h2>
            <p>Classes Completed</p>
          </div>
          <div className="stat-box stagger-item">
            <h2>97.5k+</h2>
            <p>Satisfaction Rate</p>
          </div>
          <div className="stat-box stagger-item">
            <h2>100.2k+</h2>
            <p>Students Community</p>
          </div>
        </div>
      </section>

      {/* 4. About / Solution Section */}
      <section className="section container">
        <div className="solution-split">
          <div className="solution-img-wrapper">
            <img 
              src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
              alt="Education Solution" 
              style={{ borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-lg)' }}
            />
          </div>
          
          <div className="solution-content">
            <span style={{ color: 'var(--accent-gold)', fontWeight: 600, letterSpacing: '1px', fontSize: '0.9rem', textTransform: 'uppercase' }}>More About Us</span>
            <h2 style={{ marginTop: '8px' }}>All In One Education Solution Makes Your Better Skills</h2>
            <p className="subtitle" style={{ marginBottom: '24px' }}>
              Institute combines flat transparent structures and merit-based strategy. Their body of team embraces innovations in tech functionality.
            </p>
            
            <ul className="solution-list">
              <li>
                <FiCheckCircle className="check-icon" size={20} />
                <span>We aim to empower individuals of all backgrounds with the knowledge and skills necessary for success in the modern world.</span>
              </li>
              <li>
                <FiCheckCircle className="check-icon" size={20} />
                <span>Interactive, project-based learning to ensure practical application of concepts.</span>
              </li>
              <li>
                <FiCheckCircle className="check-icon" size={20} />
                <span>24/7 access to course materials and community forums.</span>
              </li>
            </ul>
            
            <Link to="/courses" className="btn btn-primary btn-lg">
              Learn More <FiArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Popular Courses Carousel */}
      <section className="section bg-secondary" style={{ paddingBottom: '120px' }}>
        <div className="container">
          <div className="text-center">
            <span style={{ color: 'var(--accent-gold)', fontWeight: 600, letterSpacing: '1px', fontSize: '0.9rem', textTransform: 'uppercase' }}>Popular Courses</span>
            <h2 style={{ marginTop: '8px' }}>Our Popular Online Courses</h2>
          </div>
          
          <div className="course-carousel-wrapper">
            {popularCourses.length > 0 ? (
              <Swiper
                modules={[Pagination, Autoplay]}
                spaceBetween={30}
                slidesPerView={1}
                pagination={{ clickable: true }}
                autoplay={{ delay: 3000, disableOnInteraction: false }}
                breakpoints={{
                  640: { slidesPerView: 2 },
                  1024: { slidesPerView: 3 },
                  1280: { slidesPerView: 4 }
                }}
                style={{ padding: '20px 5px 60px' }}
              >
                {popularCourses.map((course) => (
                  <SwiperSlide key={course._id} style={{ height: 'auto' }}>
                    <div className="course-card">
                      <img 
                        src={course.thumbnail || 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80'} 
                        alt={course.title} 
                        className="course-card-img" 
                      />
                      <div className="course-card-content">
                        <div className="course-card-meta">
                          <span>{course.category}</span>
                          <span><HiOutlineStar style={{ color: 'var(--accent-gold)', display: 'inline', marginBottom: '-2px' }}/> 4.8</span>
                        </div>
                        <h3 className="course-card-title">{course.title}</h3>
                        <div className="course-card-footer">
                          <span className="course-card-price">₹{course.price.toLocaleString('en-IN')}</span>
                          <Link to={`/courses/${course._id}`} className="btn btn-secondary btn-sm" style={{ padding: '8px 16px' }}>
                            View
                          </Link>
                        </div>
                      </div>
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
            ) : (
              <p className="text-center text-muted" style={{ padding: '40px' }}>Loading courses...</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
