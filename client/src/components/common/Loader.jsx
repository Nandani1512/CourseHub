const Loader = ({ inline }) => {
  if (inline) {
    return (
      <div className="loader-inline">
        <div className="loader-spinner" />
      </div>
    );
  }

  return (
    <div className="loader-overlay">
      <div className="loader-spinner" />
    </div>
  );
};

export default Loader;
