import React, { useState, useEffect } from "react";

// Custom hook: useFetch
function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!url) return;
    setLoading(true);
    setError(null);
    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error("Gagal fetch data");
        return res.json();
      })
      .then(setData)
      .catch(setError)
      .finally(() => setLoading(false));
  }, [url]);

  return { data, loading, error };
}

// Custom hook: useLocalStorage
function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : initialValue;
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
}

// Custom hook: useToggle
function useToggle(initial = false) {
  const [state, setState] = useState(initial);
  const toggle = () => setState((s) => !s);
  return [state, toggle];
}

// Custom hook: useWindowSize
function useWindowSize() {
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  useEffect(() => {
    const handleResize = () => setSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  return size;
}

const API_KEY = "40f4fcb379130fc1b7e1742cbd5cd277";
function AplikasiCuaca() {
  const [kota, setKota] = useLocalStorage("kotaTerakhir", "Jakarta");
  const [input, setInput] = useState(kota);
  const [unitC, toggleUnit] = useToggle(true);
  const { width } = useWindowSize();
  const url = kota
    ? `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(kota)}&appid=${API_KEY}&units=metric&lang=id` 
    : null;
  const { data, loading, error } = useFetch(url);

  const temp = data ? (unitC ? data.main.temp : (data.main.temp * 9) / 5 + 32) : null;
  const tempMin = data ? (unitC ? data.main.temp_min : (data.main.temp_min * 9) / 5 + 32) : null;
  const tempMax = data ? (unitC ? data.main.temp_max : (data.main.temp_max * 9) / 5 + 32) : null;
  const unitLabel = unitC ? "°C" : "°F";

  // Waktu lokal kota (dari timezone offset)
  let waktuLokal = null;
  if (data) {
    const now = new Date();
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    waktuLokal = new Date(utc + 1000 * data.timezone).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    setKota(input);
  };

  return (
    <div
      style={{
        maxWidth: 420,
        margin: "40px auto",
        padding: width < 500 ? 16 : 32,
        borderRadius: 16,
        background: "linear-gradient(135deg, #e0e7ff 60%, #f8fafc 100%)",
        boxShadow: "0 4px 24px 0 #6366f180, 0 1.5px 4px 0 #6366f120",
        fontFamily: "inherit"
      }}
    >
      <h2 style={{ textAlign: "center", color: "#2563eb", marginBottom: 18 }}>Aplikasi Cuaca</h2>
      <form onSubmit={handleSubmit} style={{ display: "flex", gap: 8, marginBottom: 18 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Cari kota..."
          style={{
            flex: 1,
            padding: "10px 12px",
            borderRadius: 8,
            border: "1.5px solid #c7d2fe",
            fontSize: 16
          }}
        />
        <button
          type="submit"
          style={{
            padding: "10px 18px",
            borderRadius: 8,
            border: "none",
            background: "#2563eb",
            color: "#fff",
            fontWeight: 600,
            fontSize: 16,
            cursor: "pointer"
          }}
        >Cari</button>
      </form>
      {loading && <div style={{ textAlign: "center", color: "#64748b" }}>Mengambil data cuaca...</div>}
      {error && <div style={{ color: "#ef4444", textAlign: "center" }}>Gagal mengambil data cuaca</div>}
      {data && (
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: width < 500 ? 38 : 54, fontWeight: 700, color: "#2563eb", display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
            {data.weather[0].icon && (
              <img src={`https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`} alt="icon cuaca" style={{ width: 54, height: 54, marginRight: 2 }} />
            )}
            {temp.toFixed(1)} {unitLabel}
            <button
              onClick={toggleUnit}
              style={{
                marginLeft: 10,
                background: "#010202ff",
                border: "1px solid #c7d2fe",
                borderRadius: 6,
                padding: "2px 10px",
                fontSize: 15,
                cursor: "pointer"
              }}
              title="Ganti satuan suhu"
            >
              {unitC ? "°F" : "°C"}
            </button>
          </div>
          <div style={{ fontSize: 20, color: "#334155", marginBottom: 8 }}>{data.name}, {data.sys.country}</div>
          <div style={{ color: "#64748b", fontSize: 16, marginBottom: 4 }}>{data.weather[0].description.charAt(0).toUpperCase() + data.weather[0].description.slice(1)}</div>
          <div style={{ color: "#64748b", fontSize: 15, marginBottom: 4 }}>
            Kelembapan: {data.main.humidity}% | Angin: {data.wind.speed} m/s
          </div>
          <div style={{ color: "#64748b", fontSize: 15, marginBottom: 4 }}>
            Suhu min: {tempMin.toFixed(1)}{unitLabel} | Suhu maks: {tempMax.toFixed(1)}{unitLabel}
          </div>
          <div style={{ color: "#64748b", fontSize: 15, marginBottom: 4 }}>
            Waktu lokal: {waktuLokal}
          </div>
        </div>
      )}
    </div>
  );
}

export default AplikasiCuaca;
