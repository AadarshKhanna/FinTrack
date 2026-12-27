import React from 'react';
import './StockDisplay.css';

export function formatAmount(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value.toFixed(2) : '—';
}

function StockDisplay({ stocks = [], currency }) {
  return (
    <div className="stock-display">
      {(Array.isArray(stocks) ? stocks : []).filter(Boolean).map((stock, index) => (
        <div key={index} className="stock-card">
          <div className="stock-info">
            <h2>{stock.name}</h2>
            <p>{stock.sector}</p>
          </div>
          <div className="stock-details">
            <div className="stock-detail">
              <p>Live Price</p>
              <h3>{currency}{formatAmount(stock.liveprice ?? stock.livePrice)}</h3>
            </div>
            <div className="stock-detail">
              <p>Units</p>
              <h3>{stock.units ?? '—'}</h3>
            </div>
            <div className="stock-detail">
              <p>Avg. Buy Price</p>
              <h3>{currency}{formatAmount(stock.avgbuyprice)}</h3>
            </div>
            <div className="stock-detail">
              <p>Current Value</p>
              <h3>{currency}{formatAmount(stock.currentvalue)}</h3>
              <p style={{ color: Number.isFinite(stock.change) ? (stock.change >= 0 ? '#45c49b' : '#f05454') : 'inherit' }}>
              {Number.isFinite(stock.change) ? `${stock.change >= 0 ? '▲' : '▼'} ${formatAmount(stock.change)}%` : '—'}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default StockDisplay;
