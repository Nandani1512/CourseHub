import { Link } from 'react-router-dom';
import { HiOutlineAcademicCap } from 'react-icons/hi';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <h3>
              <span className="text-gradient">CourseHub</span>
            </h3>
            <p>
              Empowering learners worldwide with premium courses, expert
              instructors, and a world-class learning experience.
            </p>
          </div>

          <div className="footer-col">
            <h4>Platform</h4>
            <Link to="/courses">Browse Courses</Link>
            <Link to="/dashboard">My Dashboard</Link>
            <Link to="/register">Get Started</Link>
          </div>

          <div className="footer-col">
            <h4>Categories</h4>
            <Link to="/courses?category=Web Development">Web Development</Link>
            <Link to="/courses?category=Data Science">Data Science</Link>
            <Link to="/courses?category=Design">Design</Link>
          </div>

          <div className="footer-col">
            <h4>Support</h4>
            <a href="#">Help Center</a>
            <a href="#">Contact Us</a>
            <a href="#">Privacy Policy</a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} CourseHub. All rights reserved. Built with ❤️</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
