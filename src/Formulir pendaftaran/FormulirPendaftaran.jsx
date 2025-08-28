import React, { useState, useTransition, useOptimistic } from "react";

// Custom hook for form state and validation
function useFormState(initial) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!values.nama.trim()) errs.nama = "Nama wajib diisi";
    if (!values.email.trim()) errs.email = "Email wajib diisi";
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.email)) errs.email = "Format email tidak valid";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
  };

  return { values, setValues, errors, validate, handleChange };
}

// Custom hook for submit status
function useFormStatus() {
  const [status, setStatus] = useState("");
  return [status, setStatus];
}

function FormulirPendaftaran() {
  const { values, errors, validate, handleChange, setValues } = useFormState({ nama: "", email: "" });
  const [status, setStatus] = useFormStatus();
  const [isPending, startTransition] = useTransition();
  const [peserta, setPeserta] = useState([]);
  const [optimisticPeserta, addOptimisticPeserta] = useOptimistic(peserta, (state, newPeserta) => [...state, newPeserta]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setStatus("");
    if (!validate()) {
      setStatus("Form tidak valid!");
      return;
    }
    startTransition(() => {
      setStatus("Menyimpan...");
      addOptimisticPeserta({ nama: values.nama, email: values.email });
      setTimeout(() => {
        setPeserta((prev) => [...prev, { nama: values.nama, email: values.email }]);
        setStatus("Berhasil disimpan!");
        setValues({ nama: "", email: "" });
      }, 1200);
    });
  };

  return (
    <div style={{
      maxWidth: 420,
      margin: "40px auto",
      padding: 32,
      borderRadius: 18,
      background: "linear-gradient(135deg, #f8fafc 60%, #e0e7ff 100%)",
      boxShadow: "0 4px 24px 0 #6366f180, 0 1.5px 4px 0 #6366f120"
    }}>
      <h2 style={{
        textAlign: "center",
        color: "#3730a3",
        marginBottom: 24,
        letterSpacing: 1
      }}>Formulir Pendaftaran Online</h2>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <label style={{ fontWeight: 500, color: "#6366f1" }}>Nama</label>
          <input
            name="nama"
            value={values.nama}
            onChange={handleChange}
            disabled={isPending}
            style={{
              padding: "10px 12px",
              borderRadius: 8,
              border: errors.nama ? "1.5px solid #ef4444" : "1.5px solid #c7d2fe",
              outline: "none",
              fontSize: 16,
              background: isPending ? "#f1f5f9" : "#fff"
            }}
            placeholder="Masukkan nama lengkap"
          />
          {errors.nama && <span style={{ color: "#ef4444", fontSize: 13 }}>{errors.nama}</span>}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <label style={{ fontWeight: 500, color: "#6366f1" }}>Email</label>
          <input
            name="email"
            value={values.email}
            onChange={handleChange}
            disabled={isPending}
            style={{
              padding: "10px 12px",
              borderRadius: 8,
              border: errors.email ? "1.5px solid #ef4444" : "1.5px solid #c7d2fe",
              outline: "none",
              fontSize: 16,
              background: isPending ? "#f1f5f9" : "#fff"
            }}
            placeholder="Masukkan email aktif"
          />
          {errors.email && <span style={{ color: "#ef4444", fontSize: 13 }}>{errors.email}</span>}
        </div>
        <button
          type="submit"
          disabled={isPending}
          style={{
            marginTop: 8,
            padding: "12px 0",
            borderRadius: 8,
            border: "none",
            background: isPending ? "#a5b4fc" : "#6366f1",
            color: "#fff",
            fontWeight: 600,
            fontSize: 16,
            letterSpacing: 1,
            cursor: isPending ? "not-allowed" : "pointer",
            boxShadow: isPending ? "none" : "0 2px 8px 0 #6366f140"
          }}
        >
          {isPending ? (
            <span>
              <span className="loader" style={{
                display: "inline-block",
                width: 18,
                height: 18,
                border: "2.5px solid #fff",
                borderTop: "2.5px solid #6366f1",
                borderRadius: "50%",
                animation: "spin 1s linear infinite",
                marginRight: 8,
                verticalAlign: "middle"
              }} />
              Menyimpan...
            </span>
          ) : "Daftar"}
        </button>
      </form>
      <div style={{ marginTop: 18, minHeight: 28, textAlign: "center" }}>
        {status && <b style={{ color: status.includes("Berhasil") ? "#22c55e" : status.includes("tidak valid") ? "#ef4444" : "#6366f1" }}>{status}</b>}
      </div>
      <h3 style={{ marginTop: 32, color: "#3730a3", fontWeight: 600, fontSize: 20, letterSpacing: 1 }}>Daftar Peserta</h3>
      <ul style={{ margin: 0, padding: 0, listStyle: "none", marginTop: 12 }}>
        {optimisticPeserta.length === 0 && <li style={{ color: "#64748b", fontStyle: "italic" }}>Belum ada peserta.</li>}
        {optimisticPeserta.map((p, i) => (
          <li key={i} style={{
            background: "#eef2ff",
            borderRadius: 7,
            marginBottom: 8,
            padding: "10px 14px",
            color: "#3730a3",
            fontWeight: 500,
            fontSize: 15,
            boxShadow: "0 1px 4px 0 #6366f120"
          }}>
            <span style={{ fontWeight: 600 }}>{p.nama}</span> <span style={{ color: "#6366f1" }}>({p.email})</span>
          </li>
        ))}
      </ul>
      {/* Loader animation style */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default FormulirPendaftaran;
