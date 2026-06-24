const MetricsBar = () => {
  return (
    <div className="metrics">
  <div className="metric-item">
    <div className="metric-title">Active Contract</div>
    <div className="metric-value">4</div>
  </div>

  <div className="metric-item">
    <div className="metric-title">Expiring (30 Days)</div>
    <div className="metric-value">1</div>
  </div>

  <div className="metric-item">
    <div className="metric-title">Total Volume</div>
    <div className="metric-value">5200 MWh</div>
  </div>

  <div className="metric-item">
    <div className="metric-title">Linked Meter</div>
    <div className="metric-value">9</div>
  </div>
</div>
  );
};

export default MetricsBar;