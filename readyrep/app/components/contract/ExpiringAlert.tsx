const ExpiringAlert = () => {
  return (
    <div className="alert-box">
      
      {/* ✅ Left section */}
      <div className="alert-left">

        {/* ✅ Info Icon */}
        <div className="alert-icon">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#dc2626"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
        </div>

        {/* ✅ Text */}
        <div>
          <div className="alert-badge">CONTRACT EXPIRING</div>

          <div className="alert-text">
            1 contract requires review due to an upcoming expiration.
          </div>
        </div>
      </div>

      {/* ✅ Right button */}
      <button className="alert-btn">
        Renew Contract
      </button>
    </div>
  );
};

export default ExpiringAlert;