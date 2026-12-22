import React, { useMemo, useState } from 'react';
import {
  X,
  Trash2,
  ArrowRight,
  Search,
  Sun,
  Snowflake,
  Home,
  CarFront,
  Info,
  Phone,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatPrice } from '../utils/format';

export function FavoritesDrawer() {
  const { favorites, toggleFavorite, favoritesOpen, setFavoritesOpen, cars, setSelectedCar, currency, t } = useApp();

  if (!favoritesOpen) return null;
  const favCars = cars.filter((c) => favorites.includes(c.id));

  return (
    <div className="drawer-backdrop" onClick={() => setFavoritesOpen(false)}>
      <aside className="side-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <h3>
            {t.favorites.title} <span className="count-pill">{favCars.length}</span>
          </h3>
          <button type="button" className="icon-btn" onClick={() => setFavoritesOpen(false)}>
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          {favCars.length === 0 ? (
            <div className="empty-state-sm">
              <Sparkles size={28} />
              <p>{t.favorites.empty}</p>
              <a href="catalog.html" className="btn-primary sm">
                {t.favorites.browse}
              </a>
            </div>
          ) : (
            favCars.map((car) => (
              <div key={car.id} className="fav-item">
                <img
                  src={car.image}
                  alt={car.model}
                  onClick={() => {
                    setSelectedCar(car);
                    setFavoritesOpen(false);
                  }}
                />
                <div className="fav-item-info">
                  <span className="fav-brand">{car.brand}</span>
                  <h4
                    onClick={() => {
                      setSelectedCar(car);
                      setFavoritesOpen(false);
                    }}
                  >
                    {car.model}
                  </h4>
                  <strong>{formatPrice(car.price, currency)}</strong>
                </div>
                <button
                  type="button"
                  className="icon-btn danger"
                  onClick={() => toggleFavorite(car.id)}
                  title={t.favorites.remove}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}

export function CompareModal() {
  const { compareIds, setCompareIds, compareOpen, setCompareOpen, cars, currency, t, setSelectedCar } = useApp();

  if (!compareOpen) return null;
  const list = cars.filter((c) => compareIds.includes(c.id));

  const maxHp = Math.max(...list.map((c) => Number(c.horsepower) || 0), 0);
  const minAccel = Math.min(...list.map((c) => Number(c.acceleration) || 99), 99);
  const maxSpeed = Math.max(...list.map((c) => Number(c.topSpeed) || 0), 0);
  const minPrice = Math.min(...list.map((c) => Number(c.price) || Infinity), Infinity);

  const getFuelLabel = (fuel) => {
    const key = Object.keys(t.fuel).find((k) => k.toLowerCase() === String(fuel || '').toLowerCase());
    return key ? t.fuel[key] : fuel;
  };
  const getTransLabel = (trans) => {
    const key = Object.keys(t.transmission).find((k) => k.toLowerCase() === String(trans || '').toLowerCase());
    return key ? t.transmission[key] : trans;
  };

  const rows = [
    {
      label: t.admin.cars.cols.price,
      render: (c) => formatPrice(c.price, currency),
      isBest: (c) => Number(c.price) === minPrice,
    },
    {
      label: t.modal.power,
      render: (c) => (c.horsepower ? `${c.horsepower} HP` : '—'),
      isBest: (c) => maxHp > 0 && Number(c.horsepower) === maxHp,
    },
    {
      label: t.modal.acceleration,
      render: (c) => (c.acceleration ? `${c.acceleration} s` : '—'),
      isBest: (c) => minAccel < 99 && Number(c.acceleration) === minAccel,
    },
    {
      label: t.modal.topSpeed,
      render: (c) => (c.topSpeed ? `${c.topSpeed} km/h` : '—'),
      isBest: (c) => maxSpeed > 0 && Number(c.topSpeed) === maxSpeed,
    },
    { label: t.modal.engine, render: (c) => c.engine || '—' },
    { label: t.modal.fuel, render: (c) => getFuelLabel(c.fuel) || '—' },
    { label: t.modal.transmission, render: (c) => getTransLabel(c.transmission) || '—' },
    { label: t.card.year, render: (c) => c.year || '—' },
    { label: t.modal.seats, render: (c) => c.seats || 4 },
  ];

  return (
    <div className="modal-backdrop" onClick={() => setCompareOpen(false)}>
      <div className="compare-modal" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <h3>{t.compare.title}</h3>
          <button type="button" className="icon-btn" onClick={() => setCompareOpen(false)}>
            <X size={18} />
          </button>
        </div>

        {list.length < 2 ? (
          <div className="empty-state-sm padded">
            <p>{t.compare.empty}</p>
            <a href="catalog.html" className="btn-primary sm">
              {t.favorites.browse}
            </a>
          </div>
        ) : (
          <div className="compare-table-wrap">
            <table className="compare-table">
              <thead>
                <tr>
                  <th />
                  {list.map((car) => (
                    <th key={car.id}>
                      <div className="compare-head-card">
                        <button
                          type="button"
                          className="compare-remove"
                          onClick={() => setCompareIds((prev) => prev.filter((id) => id !== car.id))}
                        >
                          <X size={13} />
                        </button>
                        <img
                          src={car.image}
                          alt={car.model}
                          onClick={() => {
                            setCompareOpen(false);
                            setSelectedCar(car);
                          }}
                        />
                        <span>{car.brand}</span>
                        <strong>{car.model}</strong>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    <td className="compare-label">{row.label}</td>
                    {list.map((car) => {
                      const winner = row.isBest ? row.isBest(car) : false;
                      return (
                        <td key={car.id} className={winner ? 'is-winner' : ''}>
                          <span>{row.render(car)}</span>
                          {winner && (
                            <span className="winner-badge">
                              <Trophy size={11} /> {t.compare.winner}
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export function CommandPalette() {
  const { cmdOpen, setCmdOpen, cars, setSelectedCar, toggleTheme, toggleSnow, currency, t } = useApp();
  const [query, setQuery] = useState('');

  const filteredCars = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return cars.slice(0, 5);
    return cars.filter(
      (c) =>
        `${c.brand} ${c.model} ${c.year} ${c.category} ${c.fuel}`.toLowerCase().includes(q)
    );
  }, [cars, query]);

  if (!cmdOpen) return null;

  const pages = [
    { label: t.nav.home, href: 'index.html', icon: Home },
    { label: t.nav.catalog, href: 'catalog.html', icon: CarFront },
    { label: t.nav.about, href: 'about.html', icon: Info },
    { label: t.nav.contact, href: 'contact.html', icon: Phone },
    { label: t.nav.admin, href: 'admin.html', icon: ShieldCheck },
  ].filter((p) => !query.trim() || p.label.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="modal-backdrop cmd-backdrop" onClick={() => setCmdOpen(false)}>
      <div className="cmd-palette" onClick={(e) => e.stopPropagation()}>
        <div className="cmd-input-row">
          <Search size={18} />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.cmd.placeholder}
          />
          <button type="button" className="kbd-pill" onClick={() => setCmdOpen(false)}>
            ESC
          </button>
        </div>

        <div className="cmd-results">
          {pages.length > 0 && (
            <div className="cmd-group">
              <div className="cmd-group-title">{t.cmd.pages}</div>
              {pages.map((p) => {
                const Icon = p.icon;
                return (
                  <a key={p.href} href={p.href} className="cmd-item">
                    <Icon size={15} />
                    <span>{p.label}</span>
                    <ArrowRight size={14} className="cmd-arrow" />
                  </a>
                );
              })}
            </div>
          )}

          {filteredCars.length > 0 && (
            <div className="cmd-group">
              <div className="cmd-group-title">{t.cmd.cars}</div>
              {filteredCars.map((car) => (
                <button
                  key={car.id}
                  type="button"
                  className="cmd-item"
                  onClick={() => {
                    setCmdOpen(false);
                    setSelectedCar(car);
                  }}
                >
                  <img src={car.image} alt="" className="cmd-car-thumb" />
                  <span className="cmd-car-text">
                    <strong>{car.brand} {car.model}</strong>
                    <small>{car.year} · {car.horsepower} HP</small>
                  </span>
                  <span className="cmd-car-price">{formatPrice(car.price, currency)}</span>
                </button>
              ))}
            </div>
          )}

          <div className="cmd-group">
            <div className="cmd-group-title">{t.cmd.actions}</div>
            <button
              type="button"
              className="cmd-item"
              onClick={(e) => {
                toggleTheme(e);
                setCmdOpen(false);
              }}
            >
              <Sun size={15} />
              <span>{t.cmd.toggleTheme}</span>
            </button>
            <button
              type="button"
              className="cmd-item"
              onClick={() => {
                toggleSnow();
                setCmdOpen(false);
              }}
            >
              <Snowflake size={15} />
              <span>{t.cmd.toggleSnow}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ToastStack() {
  const { toasts, dismissToast } = useApp();
  if (!toasts.length) return null;

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast-item toast-${toast.type}`}>
          {toast.type === 'warning' ? (
            <AlertTriangle size={16} />
          ) : (
            <CheckCircle2 size={16} />
          )}
          <span>{toast.message}</span>
          <button type="button" onClick={() => dismissToast(toast.id)} aria-label="Dismiss">
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
