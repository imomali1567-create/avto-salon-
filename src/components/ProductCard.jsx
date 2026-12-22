import React, { useState } from 'react';
import {
  Heart,
  Scale,
  Gauge,
  Zap,
  Calendar,
  ArrowUpRight,
  Fuel,
  Check,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatPrice } from '../utils/format';

export default function ProductCard({ car, view = 'grid', onQuickView }) {
  const {
    t,
    currency,
    favorites,
    toggleFavorite,
    compareIds,
    toggleCompare,
    setSelectedCar,
  } = useApp();

  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const isFav = favorites.includes(car.id);
  const isCompared = compareIds.includes(car.id);

  const monthlyEstimate = Math.round((car.price * 0.7) / 48);

  const handleOpen = () => {
    if (onQuickView) {
      onQuickView(car);
    } else {
      setSelectedCar(car);
    }
  };

  const handleMouseMove = (e) => {
    if (view !== 'grid') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 4, y: px * 4 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  const statusLabel = t.status[car.status] || car.status;
  const fuelKey = Object.keys(t.fuel).find((k) => k.toLowerCase() === String(car.fuel || '').toLowerCase());
  const fuelLabel = fuelKey ? t.fuel[fuelKey] : car.fuel;

  return (
    <article
      className={`product-card ${view === 'list' ? 'is-list' : ''} status-${car.status}`}
      style={
        view === 'grid'
          ? {
              transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
            }
          : undefined
      }
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Image Stage */}
      <div className="product-card-media" onClick={handleOpen}>
        <img src={car.image} alt={`${car.brand} ${car.model}`} loading="lazy" />
        <div className="product-card-scrim" />

        {/* Top Badges */}
        <div className="product-badges-left">
          <span className={`status-chip status-${car.status}`}>
            <span className="status-dot" />
            {statusLabel}
          </span>
          {car.badge && <span className="meta-chip">{car.badge}</span>}
        </div>

        {/* Floating Quick Actions */}
        <div className="product-badges-right" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className={`card-action-icon ${isFav ? 'active-fav' : ''}`}
            onClick={() => toggleFavorite(car.id)}
            aria-label={t.card.favorite}
            title={t.card.favorite}
          >
            <Heart size={16} fill={isFav ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            className={`card-action-icon ${isCompared ? 'active-cmp' : ''}`}
            onClick={() => toggleCompare(car.id)}
            aria-label={t.card.compare}
            title={t.card.compare}
          >
            {isCompared ? <Check size={16} /> : <Scale size={16} />}
          </button>
        </div>

        <span className="card-year-tag">{car.year}</span>
      </div>

      {/* Body */}
      <div className="product-card-body">
        <div className="product-card-head">
          <div>
            <span className="product-brand">{car.brand}</span>
            <h3 className="product-title" onClick={handleOpen}>
              {car.model}
            </h3>
          </div>
          <div className="product-price-wrap">
            <span className="product-price">{formatPrice(car.price, currency)}</span>
            <span className="product-monthly">
              {t.card.monthlyFrom} {formatPrice(monthlyEstimate, currency)}/mo
            </span>
          </div>
        </div>

        {/* Swatches preview */}
        {car.swatches && (
          <div className="product-swatches">
            {car.swatches.slice(0, 4).map((hex, idx) => (
              <span
                key={idx}
                className="swatch-mini"
                style={{ backgroundColor: hex }}
                title={idx === 0 ? car.color : undefined}
              />
            ))}
            <span className="swatch-label">{car.color}</span>
          </div>
        )}

        {/* Key Metrics */}
        <div className="product-specs-row">
          <div className="spec-pill">
            <Zap size={13} />
            <span>
              <strong>{car.horsepower}</strong> {t.card.power}
            </span>
          </div>
          <div className="spec-pill">
            <Gauge size={13} />
            <span>
              <strong>{car.acceleration}s</strong> {t.card.accel}
            </span>
          </div>
          <div className="spec-pill">
            <Fuel size={13} />
            <span>{fuelLabel}</span>
          </div>
          <div className="spec-pill">
            <Calendar size={13} />
            <span>{car.year}</span>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="product-card-actions">
          <button type="button" className="btn-card-primary" onClick={handleOpen}>
            <span>{t.card.quickView}</span>
            <ArrowUpRight size={15} />
          </button>
          <a
            href={`contact.html?car=${car.id}`}
            className="btn-card-ghost"
          >
            {t.card.testDrive}
          </a>
        </div>
      </div>
    </article>
  );
}
