import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import {
  INITIAL_CARS,
  INITIAL_ORDERS,
  INITIAL_CUSTOMERS,
  INITIAL_MESSAGES,
  INITIAL_ACTIVITY,
  DEFAULT_SETTINGS,
} from '../data/initialData';
import { translations } from '../data/translations';
import { triggerThemeTransition } from '../utils/format';

const AppContext = createContext(null);

const STORAGE_KEYS = {
  theme: 'apex_theme',
  lang: 'apex_lang',
  snow: 'apex_snow',
  cars: 'apex_cars_v2',
  orders: 'apex_orders_v2',
  customers: 'apex_customers_v2',
  messages: 'apex_messages_v2',
  activity: 'apex_activity_v2',
  favorites: 'apex_favorites_v2',
  compare: 'apex_compare_v2',
  settings: 'apex_settings_v2',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function normalizeCar(car, idx = 0) {
  if (!car || typeof car !== 'object') return INITIAL_CARS[idx % INITIAL_CARS.length];
  const fallback = INITIAL_CARS[idx % INITIAL_CARS.length];
  const fuelRaw = String(car.fuel || fallback.fuel).toLowerCase();
  const fuelMap = { petrol: 'Petrol', hybrid: 'Hybrid', electric: 'Electric', diesel: 'Diesel' };
  const transRaw = String(car.transmission || fallback.transmission).toLowerCase();
  const transMap = { automatic: 'Automatic', auto: 'Automatic', dct: 'DCT', singlespeed: 'SingleSpeed', 'single-speed': 'SingleSpeed' };

  return {
    ...fallback,
    ...car,
    horsepower: Number(car.horsepower ?? car.hp ?? fallback.horsepower) || fallback.horsepower,
    acceleration: Number(car.acceleration ?? car.accel ?? fallback.acceleration) || fallback.acceleration,
    topSpeed: Number(car.topSpeed ?? car.maxSpeed ?? fallback.topSpeed) || fallback.topSpeed,
    price: Number(car.price) || fallback.price,
    year: Number(car.year) || fallback.year,
    fuel: fuelMap[fuelRaw] || car.fuel || fallback.fuel,
    transmission: transMap[transRaw] || car.transmission || fallback.transmission,
    status: ['available', 'reserved', 'sold'].includes(car.status) ? car.status : 'available',
  };
}

function readCarsSafe() {
  const stored = readStorage(STORAGE_KEYS.cars, null);
  if (!Array.isArray(stored) || stored.length === 0) return INITIAL_CARS;
  const hasValidSpecs = stored.every(
    (c) => c && typeof c === 'object' && (c.horsepower || c.hp) && c.brand && c.model
  );
  if (!hasValidSpecs) return stored.map((c, idx) => normalizeCar(c, idx));
  return stored.map((c, idx) => normalizeCar(c, idx));
}

export function AppProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.theme);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.lang);
      return ['uz', 'ru', 'en'].includes(saved) ? saved : 'uz';
    } catch {
      return 'uz';
    }
  });

  const [snowEnabled, setSnowEnabled] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.snow);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const [cars, setCars] = useState(readCarsSafe);
  const [orders, setOrders] = useState(() => readStorage(STORAGE_KEYS.orders, INITIAL_ORDERS));
  const [customers, setCustomers] = useState(() => readStorage(STORAGE_KEYS.customers, INITIAL_CUSTOMERS));
  const [messages, setMessages] = useState(() => readStorage(STORAGE_KEYS.messages, INITIAL_MESSAGES));
  const [activity, setActivity] = useState(() => readStorage(STORAGE_KEYS.activity, INITIAL_ACTIVITY));
  const [favorites, setFavorites] = useState(() => readStorage(STORAGE_KEYS.favorites, []));
  const [compareIds, setCompareIds] = useState(() => readStorage(STORAGE_KEYS.compare, []));
  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...readStorage(STORAGE_KEYS.settings, DEFAULT_SETTINGS),
  }));

  // Global UI states
  const [selectedCar, setSelectedCar] = useState(null);
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  const t = useMemo(() => translations[lang] || translations.uz, [lang]);

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Apply theme to DOM
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {}
  }, [theme]);

  // Apply lang to DOM
  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_KEYS.lang, lang);
    } catch {}
  }, [lang]);

  // Persist snow
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.snow, String(snowEnabled));
    } catch {}
  }, [snowEnabled]);

  // Persist data collections
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cars, JSON.stringify(cars));
    } catch {}
  }, [cars]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {}
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.customers, JSON.stringify(customers));
    } catch {}
  }, [customers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.messages, JSON.stringify(messages));
    } catch {}
  }, [messages]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.activity, JSON.stringify(activity));
    } catch {}
  }, [activity]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favorites));
    } catch {}
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.compare, JSON.stringify(compareIds));
    } catch {}
  }, [compareIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {}
  }, [settings]);

  // Cross-tab live synchronization across all 5 HTML pages!
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEYS.theme && (e.newValue === 'light' || e.newValue === 'dark')) {
        setThemeState(e.newValue);
      } else if (e.key === STORAGE_KEYS.lang && ['uz', 'ru', 'en'].includes(e.newValue)) {
        setLangState(e.newValue);
      } else if (e.key === STORAGE_KEYS.snow && e.newValue !== null) {
        setSnowEnabled(e.newValue === 'true');
      } else if (e.key === STORAGE_KEYS.cars && e.newValue) {
        try { setCars(JSON.parse(e.newValue)); } catch {}
      } else if (e.key === STORAGE_KEYS.orders && e.newValue) {
        try { setOrders(JSON.parse(e.newValue)); } catch {}
      } else if (e.key === STORAGE_KEYS.customers && e.newValue) {
        try { setCustomers(JSON.parse(e.newValue)); } catch {}
      } else if (e.key === STORAGE_KEYS.messages && e.newValue) {
        try { setMessages(JSON.parse(e.newValue)); } catch {}
      } else if (e.key === STORAGE_KEYS.settings && e.newValue) {
        try { setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(e.newValue) }); } catch {}
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Global Ctrl+K / Cmd+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
        setSelectedCar(null);
        setFavoritesOpen(false);
        setCompareOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const toggleTheme = useCallback(
    (event) => {
      const next = theme === 'dark' ? 'light' : 'dark';
      triggerThemeTransition(next, event, (targetTheme) => {
        document.documentElement.setAttribute('data-theme', targetTheme);
        setThemeState(targetTheme);
      });
    },
    [theme]
  );

  const setLang = useCallback((nextLang) => {
    if (['uz', 'ru', 'en'].includes(nextLang)) {
      setLangState(nextLang);
    }
  }, []);

  const toggleSnow = useCallback(() => {
    setSnowEnabled((prev) => !prev);
  }, []);

  const toggleFavorite = useCallback(
    (carId) => {
      setFavorites((prev) => {
        const exists = prev.includes(carId);
        const next = exists ? prev.filter((id) => id !== carId) : [...prev, carId];
        addToast(
          exists
            ? lang === 'ru'
              ? 'Удалено из избранного'
              : lang === 'en'
              ? 'Removed from favorites'
              : "Saralanganlardan o'chirildi"
            : lang === 'ru'
            ? 'Добавлено в избранное'
            : lang === 'en'
            ? 'Added to favorites'
            : "Saralanganlarga qo'shildi",
          'info'
        );
        return next;
      });
    },
    [addToast, lang]
  );

  const toggleCompare = useCallback(
    (carId) => {
      setCompareIds((prev) => {
        if (prev.includes(carId)) {
          return prev.filter((id) => id !== carId);
        }
        if (prev.length >= 3) {
          addToast(
            lang === 'ru'
              ? 'Можно сравнить максимум 3 автомобиля'
              : lang === 'en'
              ? 'You can compare up to 3 vehicles'
              : 'Ko‘pi bilan 3 ta avtomobilni taqqoslash mumkin',
            'warning'
          );
          return prev;
        }
        return [...prev, carId];
      });
    },
    [addToast, lang]
  );

  const logActivity = useCallback((text, type = 'info') => {
    setActivity((prev) => [
      { id: `act-${Date.now()}`, text, time: 'Just now', type },
      ...prev.slice(0, 19),
    ]);
  }, []);

  const addOrder = useCallback(
    (payload) => {
      const id = `ORD-${Math.floor(1042 + Math.random() * 8900)}`;
      const newOrder = {
        id,
        type: payload.type || 'test-drive',
        customerName: payload.customerName,
        phone: payload.phone,
        email: payload.email || '',
        carId: payload.carId || '',
        carTitle: payload.carTitle || 'Showroom Inquiry',
        amount: Number(payload.amount) || 0,
        date: payload.date || new Date().toISOString().slice(0, 10),
        branch: payload.branch || 'Tashkent City Flagship',
        status: payload.status || 'pending',
        note: payload.note || '',
        createdAt: new Date().toISOString(),
      };
      setOrders((prev) => [newOrder, ...prev]);

      // Auto-add or update customer directory
      setCustomers((prev) => {
        const exists = prev.find(
          (c) => c.phone.replace(/\s+/g, '') === (payload.phone || '').replace(/\s+/g, '')
        );
        if (exists) {
          return prev.map((c) =>
            c.id === exists.id ? { ...c, visits: c.visits + 1 } : c
          );
        }
        return [
          {
            id: `CUS-${Date.now().toString().slice(-4)}`,
            name: payload.customerName,
            phone: payload.phone,
            email: payload.email || '—',
            tier: 'lead',
            totalSpend: 0,
            visits: 1,
            joined: new Date().toISOString().slice(0, 10),
            favoriteCar: payload.carTitle || '—',
          },
          ...prev,
        ];
      });

      logActivity(`${payload.customerName} submitted ${newOrder.type} for ${newOrder.carTitle}`, 'order');
      return newOrder;
    },
    [logActivity]
  );

  const addMessage = useCallback(
    (payload) => {
      const newMsg = {
        id: `MSG-${Date.now().toString().slice(-4)}`,
        name: payload.name,
        phone: payload.phone,
        email: payload.email || '',
        subject: payload.subject || 'General Inquiry',
        body: payload.body,
        read: false,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [newMsg, ...prev]);
      logActivity(`New message from ${payload.name}: ${newMsg.subject}`, 'message');
      return newMsg;
    },
    [logActivity]
  );

  const addOrUpdateCar = useCallback(
    (carData) => {
      if (carData.id && cars.some((c) => c.id === carData.id)) {
        setCars((prev) => prev.map((c) => (c.id === carData.id ? { ...c, ...carData } : c)));
        logActivity(`Updated vehicle: ${carData.brand} ${carData.model}`, 'car');
      } else {
        const newCar = {
          ...carData,
          id: `car-${Date.now()}`,
          gallery: carData.gallery?.length ? carData.gallery : [carData.image],
          swatches: carData.swatches?.length ? carData.swatches : ['#18191d', '#b89452', '#d5d8de'],
          highlights: carData.highlights?.length
            ? carData.highlights
            : ['Certified 180-Point Inspection', 'Official Factory Warranty', 'VIP Concierge Delivery'],
          description:
            typeof carData.description === 'object'
              ? carData.description
              : {
                  uz: carData.description || `${carData.brand} ${carData.model} — premium holatdagi avtomobil.`,
                  ru: carData.description || `${carData.brand} ${carData.model} — автомобиль в премиальном состоянии.`,
                  en: carData.description || `${carData.brand} ${carData.model} — curated showroom specification.`,
                },
          rating: carData.rating || 4.9,
          mileage: Number(carData.mileage) || 0,
          seats: Number(carData.seats) || 4,
          drivetrain: carData.drivetrain || 'AWD',
          interior: carData.interior || 'Exclusive Leather',
          warranty: carData.warranty || '4 Years / 120,000 km',
        };
        setCars((prev) => [newCar, ...prev]);
        logActivity(`Added new vehicle: ${newCar.brand} ${newCar.model}`, 'car');
      }
    },
    [cars, logActivity]
  );

  const deleteCar = useCallback(
    (carId) => {
      const target = cars.find((c) => c.id === carId);
      setCars((prev) => prev.filter((c) => c.id !== carId));
      setFavorites((prev) => prev.filter((id) => id !== carId));
      setCompareIds((prev) => prev.filter((id) => id !== carId));
      if (target) {
        logActivity(`Removed vehicle: ${target.brand} ${target.model}`, 'car');
      }
    },
    [cars, logActivity]
  );

  const updateOrderStatus = useCallback(
    (orderId, status) => {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o))
      );
      logActivity(`Order ${orderId} changed to ${status}`, 'approve');
    },
    [logActivity]
  );

  const deleteOrder = useCallback((orderId) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
  }, []);

  const resetDemoData = useCallback(() => {
    setCars(INITIAL_CARS);
    setOrders(INITIAL_ORDERS);
    setCustomers(INITIAL_CUSTOMERS);
    setMessages(INITIAL_MESSAGES);
    setActivity(INITIAL_ACTIVITY);
    setSettings(DEFAULT_SETTINGS);
    setFavorites([]);
    setCompareIds([]);
    addToast(t.admin.settings.saved, 'success');
  }, [addToast, t]);

  const value = {
    theme,
    toggleTheme,
    lang,
    setLang,
    t,
    snowEnabled,
    setSnowEnabled,
    toggleSnow,
    currency: settings.currency,
    setCurrency: (currency) => setSettings((prev) => ({ ...prev, currency })),
    settings,
    setSettings,
    cars,
    setCars,
    addOrUpdateCar,
    deleteCar,
    orders,
    setOrders,
    addOrder,
    updateOrderStatus,
    deleteOrder,
    customers,
    setCustomers,
    messages,
    setMessages,
    addMessage,
    activity,
    logActivity,
    favorites,
    toggleFavorite,
    compareIds,
    setCompareIds,
    toggleCompare,
    selectedCar,
    setSelectedCar,
    favoritesOpen,
    setFavoritesOpen,
    compareOpen,
    setCompareOpen,
    cmdOpen,
    setCmdOpen,
    toasts,
    addToast,
    dismissToast,
    resetDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
