import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="not-found fade-in">
      <div>
        <h1 className="text-gradient">404</h1>
        <p>Oops! The page you're looking for doesn't exist.</p>
        <Link to="/" className="btn btn-primary btn-lg">
          Go Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
