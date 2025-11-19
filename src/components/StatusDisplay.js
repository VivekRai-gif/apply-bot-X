import React from 'react';

const StatusDisplay = ({ status }) => {
  if (!status.visible) return null;

  return (
    <div className={`status-display ${status.visible ? 'visible' : ''}`}>
      <div className={`status-message status-${status.type}`}>
        {status.type === 'loading' && <div className="loading-spinner"></div>}
        {status.message}
      </div>
    </div>
  );
};

export default StatusDisplay;