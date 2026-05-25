import { useState, useEffect, useCallback, useRef } from "react";

// ═══════════════════════════════════════════════════
// INITIAL DATA
// ═══════════════════════════════════════════════════
const INITIAL_PRODUCTS = [
  { id: 1, name: "Fuze Tea", category: "bebida", cost: 6.5, price: 15, stock: 24, minStock: 6, totalSold: 0, revenue: 0 },
  { id: 2, name: "Mundet", category: "bebida", cost: 7, price: 15, stock: 12, minStock: 4, totalSold: 0, revenue: 0 },
  { id: 3, name: "Coca-Cola", category: "bebida", cost: 8, price: 15, stock: 12, minStock: 4, totalSold: 0, revenue: 0 },
  { id: 4, name: "Jugos Del Valle", category: "bebida", cost: 8.5, price: 15, stock: 18, minStock: 6, totalSold: 0, revenue: 0 },
  { id: 5, name: "Gomitas", category: "gomita", cost: 11.1, price: 20, stock: 30, minStock: 10, totalSold: 0, revenue: 0 },
  { id: 6, name: "Sabritas Originales", category: "papa", cost: 10, price: 17, stock: 8, minStock: 3, totalSold: 0, revenue: 0 },
  { id: 7, name: "Fritos", category: "papa", cost: 10, price: 17, stock: 6, minStock: 3, totalSold: 0, revenue: 0 },
  { id: 8, name: "Cheetos Flaming Hot", category: "papa", cost: 10, price: 17, stock: 8, minStock: 3, totalSold: 0, revenue: 0 },
  { id: 9, name: "Doritos Dinamita", category: "papa", cost: 10, price: 17, stock: 6, minStock: 3, totalSold: 0, revenue: 0 },
  { id: 10, name: "Doritos Rojos", category: "papa", cost: 10, price: 17, stock: 5, minStock: 3, totalSold: 0, revenue: 0 },
  { id: 11, name: "Ruffles Queso", category: "papa", cost: 10, price: 17, stock: 5, minStock: 3, totalSold: 0, revenue: 0 },
  { id: 12, name: "Rancheritos", category: "papa", cost: 10, price: 17, stock: 7, minStock: 3, totalSold: 0, revenue: 0 },
  { id: 13, name: "Cheetos Torciditos", category: "papa", cost: 10, price: 17, stock: 6, minStock: 3, totalSold: 0, revenue: 0 },
  { id: 14, name: "Churrumais", category: "papa", cost: 10, price: 17, stock: 5, minStock: 3, totalSold: 0, revenue: 0 },
];

const INITIAL_GROUPS = [
  { id: "principal", name: "Escuela principal" },
  { id: "externa", name: "Otra escuela" },
];

const INITIAL_PEOPLE = [
  { id: "owner", name: "Juan", role: "jefe", groupId: "principal", profitPct: 60, fixedSalary: 0, active: true },
  { id: "partner", name: "Socio externo", role: "socio", groupId: "externa", profitPct: 40, fixedSalary: 0, active: true },
  { id: "worker", name: "Trabajador", role: "trabajador", groupId: "principal", profitPct: 0, fixedSalary: 150, active: true },
];

const INITIAL_STATE = {
  products: INITIAL_PRODUCTS,
  salesHistory: [],
  cashbox: { total: 500, reinvestment: 0, expenses: 0 },
  partnerSplit: { user: 60, partner: 40 },
  people: INITIAL_PEOPLE,
  groups: INITIAL_GROUPS,
  sauces: { chamoy: { bottles: 2, usedMl: 0 }, valentina: { bottles: 2, usedMl: 0 } },
};

function normalizeState(state) {
  const partnerSplit = state.partnerSplit || INITIAL_STATE.partnerSplit;
  const groups = state.groups?.length ? state.groups : INITIAL_GROUPS;
  const people = state.people?.length
    ? state.people
    : [
        { ...INITIAL_PEOPLE[0], profitPct: partnerSplit.user ?? 60 },
        { ...INITIAL_PEOPLE[1], profitPct: partnerSplit.partner ?? 40 },
        INITIAL_PEOPLE[2],
      ];
  return {
    ...INITIAL_STATE,
    ...state,
    groups,
    people: people.map(p => ({
      ...p,
      profitPct: Number(p.profitPct || 0),
      fixedSalary: Number(p.fixedSalary || 0),
      active: p.active !== false,
    })),
    products: (state.products || INITIAL_PRODUCTS).map(p => ({ barcode: "", ...p })),
    salesHistory: (state.salesHistory || []).map(s => ({
      sellerId: "owner",
      sellerName: "Juan",
      groupId: "principal",
      ...s,
    })),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem("escuelaNegocio_v2");
    return normalizeState(raw ? JSON.parse(raw) : INITIAL_STATE);
  } catch { return INITIAL_STATE; }
}
function saveState(state) {
  try { localStorage.setItem("escuelaNegocio_v2", JSON.stringify(state)); } catch {}
}

// ═══════════════════════════════════════════════════
// ICONS
// ═══════════════════════════════════════════════════
const Icon = ({ name, size = 18 }) => {
  const icons = {
    home: "M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z M9 22V12h6v10",
    box: "M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z M3.27 6.96L12 12.01l8.73-5.05 M12 22.08V12",
    cart: "M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z M3 6h18 M16 10a4 4 0 01-8 0",
    dollar: "M12 2v20 M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6",
    chart: "M18 20V10 M12 20V4 M6 20v-6",
    alert: "M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z M12 9v4 M12 17h.01",
    plus: "M12 5v14 M5 12h14",
    edit: "M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7 M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z",
    trash: "M3 6h18 M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2",
    check: "M20 6L9 17l-5-5",
    x: "M18 6L6 18 M6 6l12 12",
    refresh: "M23 4v6h-6 M1 20v-6h6 M3.51 9a9 9 0 0114.85-3.36L23 10 M1 14l4.64 4.36A9 9 0 0020.49 15",
    users: "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2 M23 21v-2a4 4 0 00-3-3.87 M16 3.13a4 4 0 010 7.75",
    trend: "M23 6l-9.5 9.5-5-5L1 18 M17 6h6v6",
    package: "M16.5 9.4l-9-5.18 M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z M3.27 6.96L12 12.01l8.73-5.05 M12 22.08V12",
    droplet: "M12 2.69l5.66 5.66a8 8 0 11-11.31 0z",
    settings: "M12 15a3 3 0 100-6 3 3 0 000 6z M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z",
    eye: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 9a3 3 0 100 6 3 3 0 000-6z",
    fire: "M8.5 14.5A2.5 2.5 0 0011 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 01-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 002.5 2.5z",
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {(icons[name] || "").split(" M").map((d, i) => (
        <path key={i} d={i === 0 ? d : "M" + d} />
      ))}
    </svg>
  );
};

// ═══════════════════════════════════════════════════
// UTILITIES
// ═══════════════════════════════════════════════════
const fmt = (n) => `$${Number(n).toFixed(2)}`;
const pct = (n) => `${Number(n).toFixed(1)}%`;
const today = () => new Date().toISOString().split("T")[0];
const weekAgo = () => { const d = new Date(); d.setDate(d.getDate() - 7); return d.toISOString().split("T")[0]; };
const catColor = { bebida: "#38bdf8", papa: "#f97316", gomita: "#e879f9" };
const catIcon = { bebida: "droplet", papa: "fire", gomita: "package" };
const roleLabels = { jefe: "Jefe", socio: "Socio", trabajador: "Trabajador" };
const roleColors = { jefe: "#a78bfa", socio: "#34d399", trabajador: "#f59e0b" };

function getGroupName(state, groupId) {
  return state.groups?.find(g => g.id === groupId)?.name || "Sin grupo";
}

function getSeller(state, sellerId) {
  return state.people?.find(p => p.id === sellerId) || state.people?.[0] || INITIAL_PEOPLE[0];
}

function getPayoutRows(state, sales) {
  const people = state.people || INITIAL_PEOPLE;
  return people.filter(p => p.active !== false).map(person => {
    const personSales = person.role === "jefe" ? sales : sales.filter(s => s.sellerId === person.id);
    const salesProfit = personSales.reduce((a, s) => a + (s.netProfit || 0), 0);
    const commission = person.role === "trabajador" ? 0 : salesProfit * (Number(person.profitPct || 0) / 100);
    const salary = person.role === "trabajador" ? Number(person.fixedSalary || 0) : 0;
    return {
      ...person,
      groupName: getGroupName(state, person.groupId),
      salesCount: personSales.length,
      baseProfit: salesProfit,
      payout: commission + salary,
    };
  });
}

function getPayoutSummary(state, sales) {
  const gross = sales.reduce((a, s) => a + (s.grossRevenue || 0), 0);
  const net = sales.reduce((a, s) => a + (s.netProfit || 0), 0);
  const rows = getPayoutRows(state, sales);
  const payouts = rows.reduce((a, p) => a + p.payout, 0);
  return { gross, net, rows, payouts, remaining: net - payouts };
}

// ═══════════════════════════════════════════════════
// COMPONENTS
// ═══════════════════════════════════════════════════

function StatCard({ label, value, sub, accent = "#a78bfa", icon }) {
  return (
    <div style={{ background: "#111318", border: "1px solid #1e2028", borderRadius: 14, padding: "16px 18px", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 0, right: 0, width: 60, height: 60, background: accent + "18", borderRadius: "0 14px 0 60px" }} />
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <span style={{ color: accent }}><Icon name={icon || "chart"} size={16} /></span>
        <span style={{ color: "#6b7280", fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase", fontWeight: 600 }}>{label}</span>
      </div>
      <div style={{ fontSize: 24, fontWeight: 700, color: "#f1f5f9", letterSpacing: "-0.02em" }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: "#4b5563", marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

function Badge({ label, color }) {
  return <span style={{ background: color + "22", color, borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 600 }}>{label}</span>;
}

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "#000000cc", zIndex: 100, display: "flex", alignItems: "flex-end", justifyContent: "center" }} onClick={onClose}>
      <div style={{ background: "#0f1117", border: "1px solid #1e2028", borderRadius: "20px 20px 0 0", width: "100%", maxWidth: 480, maxHeight: "90vh", overflowY: "auto", padding: 24 }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <span style={{ fontWeight: 700, fontSize: 17, color: "#f1f5f9" }}>{title}</span>
          <button onClick={onClose} style={{ background: "#1e2028", border: "none", borderRadius: 8, padding: "6px 8px", color: "#9ca3af", cursor: "pointer" }}><Icon name="x" size={16} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Input({ label, ...props }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 6, fontWeight: 500 }}>{label}</div>}
      <input {...props} style={{ width: "100%", background: "#1a1d24", border: "1px solid #2a2d35", borderRadius: 10, padding: "10px 14px", color: "#f1f5f9", fontSize: 14, outline: "none", boxSizing: "border-box", ...props.style }} />
    </div>
  );
}

function Select({ label, options, ...props }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 6, fontWeight: 500 }}>{label}</div>}
      <select {...props} style={{ width: "100%", background: "#1a1d24", border: "1px solid #2a2d35", borderRadius: 10, padding: "10px 14px", color: "#f1f5f9", fontSize: 14, outline: "none", boxSizing: "border-box" }}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

function Btn({ children, onClick, variant = "primary", small, disabled, full }) {
  const styles = {
    primary: { background: "#7c3aed", color: "#fff", border: "none" },
    secondary: { background: "#1e2028", color: "#d1d5db", border: "1px solid #2a2d35" },
    danger: { background: "#7f1d1d", color: "#fca5a5", border: "none" },
    success: { background: "#065f46", color: "#6ee7b7", border: "none" },
  };
  return (
    <button onClick={onClick} disabled={disabled} style={{ ...styles[variant], borderRadius: 10, padding: small ? "7px 14px" : "11px 18px", fontSize: small ? 13 : 14, fontWeight: 600, cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.5 : 1, width: full ? "100%" : undefined, display: full ? "block" : undefined }}>
      {children}
    </button>
  );
}

function BarcodeScanner({ onScan }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [active, setActive] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!active) return undefined;
    let cancelled = false;
    let detector;

    const stop = () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    };

    const start = async () => {
      if (!("BarcodeDetector" in window)) {
        setError("Tu navegador no tiene lector de camara. Puedes usar un lector USB o escribir el codigo.");
        setActive(false);
        return;
      }
      try {
        detector = new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "code_39", "qr_code"] });
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        const tick = async () => {
          if (cancelled || !videoRef.current) return;
          try {
            const codes = await detector.detect(videoRef.current);
            if (codes.length) {
              onScan(codes[0].rawValue);
              setActive(false);
              stop();
              return;
            }
          } catch {}
          requestAnimationFrame(tick);
        };
        tick();
      } catch {
        setError("No se pudo abrir la camara. Revisa permisos o usa el campo manual.");
        setActive(false);
      }
    };

    start();
    return stop;
  }, [active, onScan]);

  return (
    <div style={{ marginBottom: 12 }}>
      <Btn small variant={active ? "danger" : "secondary"} onClick={() => setActive(v => !v)}>
        {active ? "Detener camara" : "Escanear con camara"}
      </Btn>
      {error && <div style={{ color: "#f59e0b", fontSize: 11, marginTop: 8 }}>{error}</div>}
      {active && (
        <video ref={videoRef} playsInline muted style={{ width: "100%", marginTop: 10, borderRadius: 12, border: "1px solid #2a2d35", background: "#000", maxHeight: 220, objectFit: "cover" }} />
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════════════
function Dashboard({ state }) {
  const { products, salesHistory, cashbox } = state;
  const todaySales = salesHistory.filter(s => s.date === today());
  const weekSales = salesHistory.filter(s => s.date >= weekAgo());

  const grossToday = todaySales.reduce((a, s) => a + s.grossRevenue, 0);
  const grossWeek = weekSales.reduce((a, s) => a + s.grossRevenue, 0);
  const netWeek = weekSales.reduce((a, s) => a + s.netProfit, 0);
  const payoutSummary = getPayoutSummary(state, weekSales);
  const topPayouts = [...payoutSummary.rows].sort((a, b) => b.payout - a.payout).slice(0, 4);
  const userShare = topPayouts[0]?.payout || 0;
  const partnerShare = topPayouts[1]?.payout || 0;
  const partnerSplit = { user: topPayouts[0]?.name || "Persona 1", partner: topPayouts[1]?.name || "Persona 2" };

  const lowStock = products.filter(p => p.stock <= p.minStock);
  const topProducts = [...products].sort((a, b) => b.totalSold - a.totalSold).slice(0, 5);

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: "#f1f5f9", letterSpacing: "-0.03em" }}>Panel Principal</div>
        <div style={{ fontSize: 12, color: "#4b5563" }}>{new Date().toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" })}</div>
      </div>

      {lowStock.length > 0 && (
        <div style={{ background: "#7c2d12", border: "1px solid #9a3412", borderRadius: 12, padding: "12px 16px", marginBottom: 16, display: "flex", gap: 10, alignItems: "center" }}>
          <span style={{ color: "#fb923c" }}><Icon name="alert" size={16} /></span>
          <span style={{ color: "#fdba74", fontSize: 13 }}>Stock bajo: {lowStock.map(p => p.name).join(", ")}</span>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
        <StatCard label="Caja Actual" value={fmt(cashbox.total)} icon="dollar" accent="#a78bfa" />
        <StatCard label="Ventas Hoy" value={fmt(grossToday)} icon="cart" accent="#34d399" />
        <StatCard label="Ganancia Bruta Semana" value={fmt(grossWeek)} icon="trend" accent="#38bdf8" />
        <StatCard label="Ganancia Neta Semana" value={fmt(netWeek)} icon="chart" accent="#f59e0b" />
      </div>

      <div style={{ background: "#111318", border: "1px solid #1e2028", borderRadius: 14, padding: 16, marginBottom: 10 }}>
        <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>Reparto Semanal</div>
        <div style={{ display: "flex", gap: 10 }}>
          <div style={{ flex: 1, background: "#1a1d24", borderRadius: 10, padding: 12, textAlign: "center" }}>
            <div style={{ fontSize: 10, color: "#6b7280", marginBottom: 4 }}>{partnerSplit.user}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#a78bfa" }}>{fmt(userShare)}</div>
          </div>
          <div style={{ flex: 1, background: "#1a1d24", borderRadius: 10, padding: 12, textAlign: "center" }}>
            <div style={{ fontSize: 10, color: "#6b7280", marginBottom: 4 }}>{partnerSplit.partner}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#34d399" }}>{fmt(partnerShare)}</div>
          </div>
        </div>
      </div>

      <div style={{ background: "#111318", border: "1px solid #1e2028", borderRadius: 14, padding: 16 }}>
        <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>Top Productos</div>
        {topProducts.length === 0 ? (
          <div style={{ color: "#4b5563", fontSize: 13, textAlign: "center", padding: "16px 0" }}>Sin ventas registradas aún</div>
        ) : topProducts.map((p, i) => (
          <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: i < topProducts.length - 1 ? "1px solid #1a1d24" : "none" }}>
            <span style={{ color: catColor[p.category] }}><Icon name={catIcon[p.category] || "package"} size={14} /></span>
            <span style={{ flex: 1, color: "#d1d5db", fontSize: 13 }}>{p.name}</span>
            <span style={{ color: "#6b7280", fontSize: 12 }}>{p.totalSold} uds</span>
            <span style={{ color: "#a78bfa", fontSize: 13, fontWeight: 600 }}>{fmt(p.revenue)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════
// INVENTORY
// ═══════════════════════════════════════════════════
function Inventory({ state, setState }) {
  const [modal, setModal] = useState(null); // null | "add" | "edit" | "restock"
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({});
  const [filter, setFilter] = useState("all");

  const openAdd = () => { setForm({ name: "", category: "bebida", barcode: "", cost: "", price: "", stock: "", minStock: "3" }); setModal("add"); };
  const openEdit = (p) => { setSelected(p); setForm({ ...p }); setModal("edit"); };
  const openRestock = (p) => { setSelected(p); setForm({ qty: "", newCost: p.cost }); setModal("restock"); };

  const saveAdd = () => {
    if (!form.name || !form.cost || !form.price) return;
    setState(s => ({ ...s, products: [...s.products, { ...form, id: Date.now(), barcode: (form.barcode || "").trim(), cost: +form.cost, price: +form.price, stock: +form.stock || 0, minStock: +form.minStock || 3, totalSold: 0, revenue: 0 }] }));
    setModal(null);
  };

  const saveEdit = () => {
    setState(s => ({
      ...s,
      products: s.products.map(p =>
        p.id === selected.id
          ? {
              ...p,
              ...form,
              cost: +form.cost,
              price: +form.price,
              stock: +form.stock,
              minStock: +form.minStock,
              barcode: (form.barcode || "").trim()
            }
          : p
      )
    }));
    setModal(null);
  };

  const doRestock = () => {
    const qty = parseInt(form.qty);
    if (!qty || qty <= 0) return;
    const cost = parseFloat(form.newCost) || selected.cost;
    setState(s => ({
      ...s,
      products: s.products.map(p => p.id === selected.id ? { ...p, stock: p.stock + qty, cost } : p),
      cashbox: { ...s.cashbox, total: s.cashbox.total - (qty * cost), reinvestment: s.cashbox.reinvestment + (qty * cost) }
    }));
    setModal(null);
  };

  const deleteProduct = (id) => {
    setState(s => ({ ...s, products: s.products.filter(p => p.id !== id) }));
  };

  const filtered = filter === "all" ? state.products : state.products.filter(p => p.category === filter);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div style={{ fontSize: 20, fontWeight: 800, color: "#f1f5f9" }}>Inventario</div>
        <Btn small onClick={openAdd}><Icon name="plus" size={14} /> Agregar</Btn>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 16, overflowX: "auto", paddingBottom: 4 }}>
        {["all", "bebida", "papa", "gomita"].map(c => (
          <button key={c} onClick={() => setFilter(c)} style={{ background: filter === c ? "#7c3aed" : "#1e2028", border: "none", borderRadius: 8, padding: "6px 14px", color: filter === c ? "#fff" : "#9ca3af", fontSize: 12, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" }}>
            {c === "all" ? "Todo" : c.charAt(0).toUpperCase() + c.slice(1)}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {filtered.map(p => {
          const margin = ((p.price - p.cost) / p.price * 100).toFixed(0);
          const isLow = p.stock <= p.minStock;
          return (
            <div key={p.id} style={{ background: "#111318", border: `1px solid ${isLow ? "#9a3412" : "#1e2028"}`, borderRadius: 12, padding: "14px 16px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <span style={{ color: catColor[p.category] }}><Icon name={catIcon[p.category] || "package"} size={14} /></span>
                    <span style={{ color: "#f1f5f9", fontWeight: 600, fontSize: 14 }}>{p.name}</span>
                    {isLow && <Badge label="⚠ Bajo" color="#f97316" />}
                  </div>
                  <div style={{ display: "flex", gap: 12, fontSize: 12, color: "#6b7280" }}>
                    <span>Costo: <span style={{ color: "#9ca3af" }}>{fmt(p.cost)}</span></span>
                    <span>Venta: <span style={{ color: "#34d399" }}>{fmt(p.price)}</span></span>
                    <span>Margen: <span style={{ color: "#f59e0b" }}>{margin}%</span></span>
                  </div>
                  <div style={{ display: "flex", gap: 12, fontSize: 12, marginTop: 4 }}>
                    <span style={{ color: isLow ? "#fb923c" : "#6b7280" }}>Stock: <span style={{ color: isLow ? "#fb923c" : "#d1d5db", fontWeight: 700 }}>{p.stock}</span></span>
                    <span style={{ color: "#6b7280" }}>Vendidos: <span style={{ color: "#d1d5db" }}>{p.totalSold}</span></span>
                    <span style={{ color: "#6b7280" }}>Ganancia: <span style={{ color: "#a78bfa" }}>{fmt(p.revenue)}</span></span>
                  </div>
                  {p.barcode && <div style={{ color: "#4b5563", fontSize: 11, marginTop: 4 }}>Codigo: {p.barcode}</div>}
                </div>
                <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                  <button onClick={() => openRestock(p)} style={{ background: "#065f46", border: "none", borderRadius: 8, padding: "6px 8px", color: "#6ee7b7", cursor: "pointer" }} title="Reabastecer"><Icon name="plus" size={14} /></button>
                  <button onClick={() => openEdit(p)} style={{ background: "#1e2028", border: "none", borderRadius: 8, padding: "6px 8px", color: "#9ca3af", cursor: "pointer" }}><Icon name="edit" size={14} /></button>
                  <button onClick={() => deleteProduct(p.id)} style={{ background: "#450a0a", border: "none", borderRadius: 8, padding: "6px 8px", color: "#f87171", cursor: "pointer" }}><Icon name="trash" size={14} /></button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {modal === "add" && (
        <Modal title="Nuevo Producto" onClose={() => setModal(null)}>
          <Input label="Nombre" value={form.name || ""} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Ej. Fuze Tea" />
          <Input label="Codigo de barras" value={form.barcode || ""} onChange={e => setForm(f => ({ ...f, barcode: e.target.value }))} placeholder="Escanea o escribe el codigo" />
          <BarcodeScanner onScan={(code) => setForm(f => ({ ...f, barcode: code }))} />
          <Select label="Categoría" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} options={[{ value: "bebida", label: "Bebida" }, { value: "papa", label: "Papa/Botana" }, { value: "gomita", label: "Gomita" }]} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <Input label="Costo ($)" type="number" value={form.cost || ""} onChange={e => setForm(f => ({ ...f, cost: e.target.value }))} placeholder="0.00" />
            <Input label="Precio Venta ($)" type="number" value={form.price || ""} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} placeholder="0.00" />
            <Input label="Stock Actual" type="number" value={form.stock || ""} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))} placeholder="0" />
            <Input label="Stock Mínimo" type="number" value={form.minStock || ""} onChange={e => setForm(f => ({ ...f, minStock: e.target.value }))} placeholder="3" />
          </div>
          <Btn full onClick={saveAdd}>Agregar Producto</Btn>
        </Modal>
      )}

      {modal === "edit" && selected && (
        <Modal title="Editar Producto" onClose={() => setModal(null)}>
          <Input label="Nombre" value={form.name || ""} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          <Input label="Codigo de barras" value={form.barcode || ""} onChange={e => setForm(f => ({ ...f, barcode: e.target.value }))} />
          <BarcodeScanner onScan={(code) => setForm(f => ({ ...f, barcode: code }))} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <Input label="Costo ($)" type="number" value={form.cost || ""} onChange={e => setForm(f => ({ ...f, cost: e.target.value }))} />
            <Input label="Precio Venta ($)" type="number" value={form.price || ""} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} />
            <Input
              label="Stock Actual"
              type="number"
              value={form.stock || ""}
              onChange={e => setForm(f => ({ ...f, stock: e.target.value }))}
            />
            <Input label="Stock Mínimo" type="number" value={form.minStock || ""} onChange={e => setForm(f => ({ ...f, minStock: e.target.value }))} />
          </div>
          <Btn full onClick={saveEdit}>Guardar Cambios</Btn>
        </Modal>
      )}

      {modal === "restock" && selected && (
        <Modal title={`Reabastecer: ${selected.name}`} onClose={() => setModal(null)}>
          <div style={{ background: "#1a1d24", borderRadius: 10, padding: 12, marginBottom: 14, fontSize: 13, color: "#9ca3af" }}>
            Stock actual: <span style={{ color: "#f1f5f9", fontWeight: 700 }}>{selected.stock}</span>
          </div>
          <Input label="Cantidad a agregar" type="number" value={form.qty || ""} onChange={e => setForm(f => ({ ...f, qty: e.target.value }))} placeholder="0" />
          <Input label="Costo por pieza ($)" type="number" value={form.newCost || ""} onChange={e => setForm(f => ({ ...f, newCost: e.target.value }))} />
          {form.qty && form.newCost && (
            <div style={{ background: "#7c2d12", borderRadius: 10, padding: 12, marginBottom: 14, fontSize: 13, color: "#fdba74" }}>
              Se descontará de caja: {fmt(+form.qty * +form.newCost)}
            </div>
          )}
          <Btn full onClick={doRestock} variant="success">Confirmar Reabastecimiento</Btn>
        </Modal>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════
// SALES
// ═══════════════════════════════════════════════════
function Sales({ state, setState }) {
  const [step, setStep] = useState("select"); // select | return | confirm
  const [taken, setTaken] = useState({}); // productId: qty taken
  const [returned, setReturned] = useState({}); // productId: qty returned
  const [extraCash, setExtraCash] = useState("");
  const [saleDate, setSaleDate] = useState(today());
  const [sellerId, setSellerId] = useState((state.people || [])[0]?.id || "owner");
  const [barcode, setBarcode] = useState("");
  const [scanMessage, setScanMessage] = useState("");

  const sellers = (state.people || INITIAL_PEOPLE).filter(p => p.active !== false);
  const seller = getSeller(state, sellerId);

  const addProductToTaken = useCallback((product) => {
    if (!product) return;
    setTaken(t => ({ ...t, [product.id]: Math.min(product.stock, (t[product.id] || 0) + 1) }));
  }, []);

  const scanBarcode = useCallback((code) => {
    const clean = String(code || "").trim();
    if (!clean) return;
    const product = state.products.find(p => String(p.barcode || "").trim() === clean);
    if (!product) {
      setScanMessage(`No encontre producto con codigo ${clean}`);
      return;
    }
    if (product.stock <= (taken[product.id] || 0)) {
      setScanMessage(`${product.name} ya no tiene stock disponible`);
      return;
    }
    addProductToTaken(product);
    setBarcode("");
    setScanMessage(`${product.name} agregado`);
  }, [addProductToTaken, state.products, taken]);

  const totalTaken = Object.entries(taken).reduce((acc, [id, qty]) => {
    const p = state.products.find(p => p.id === parseInt(id));
    return acc + (p ? p.price * qty : 0);
  }, 0);

  const computeSold = () => {
    return Object.entries(taken).reduce((acc, [id, qty]) => {
      const soldQty = qty - (returned[id] || 0);
      if (soldQty > 0) {
        acc[id] = soldQty;
      }
      return acc;
    }, {});
  };

  const soldItems = computeSold();
  const grossRevenue = Object.entries(soldItems).reduce((acc, [id, qty]) => {
    const p = state.products.find(p => p.id === parseInt(id));
    return acc + (p ? p.price * qty : 0);
  }, 0);
  const totalCost = Object.entries(soldItems).reduce((acc, [id, qty]) => {
    const p = state.products.find(p => p.id === parseInt(id));
    return acc + (p ? p.cost * qty : 0);
  }, 0);
  const netProfit = grossRevenue - totalCost;

  const confirmSale = () => {
    const items = Object.entries(soldItems).map(([id, qty]) => {
      const p = state.products.find(p => p.id === parseInt(id));
      return { productId: parseInt(id), name: p.name, qty, revenue: p.price * qty, cost: p.cost * qty, profit: (p.price - p.cost) * qty };
    });

    const sale = {
      id: Date.now(),
      date: saleDate,
      sellerId: seller.id,
      sellerName: seller.name,
      groupId: seller.groupId,
      items,
      grossRevenue,
      netProfit,
      extra: parseFloat(extraCash) || 0,
    };

    setState(s => {
      const newProducts = s.products.map(p => {
        const soldQty = soldItems[p.id] || 0;
        const returnedQty = returned[p.id] || 0;
        const takenQty = taken[p.id] || 0;
        return soldQty > 0 ? {
          ...p,
          stock: p.stock - takenQty + returnedQty,
          totalSold: p.totalSold + soldQty,
          revenue: p.revenue + (p.price * soldQty),
        } : p;
      });
      return {
        ...s,
        products: newProducts,
        salesHistory: [...s.salesHistory, sale],
        cashbox: { ...s.cashbox, total: s.cashbox.total + grossRevenue + (parseFloat(extraCash) || 0) }
      };
    });

    setTaken({});
    setReturned({});
    setExtraCash("");
    setBarcode("");
    setScanMessage("");
    setStep("select");
  };

  return (
    <div>
      <div style={{ fontSize: 20, fontWeight: 800, color: "#f1f5f9", marginBottom: 16 }}>Registrar Venta</div>

      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {["select", "return", "confirm"].map((s, i) => (
          <div key={s} style={{ flex: 1, background: step === s ? "#7c3aed" : "#1a1d24", borderRadius: 8, padding: "8px 4px", textAlign: "center", fontSize: 11, color: step === s ? "#fff" : "#4b5563", fontWeight: 600 }}>
            {i + 1}. {s === "select" ? "Llevar" : s === "return" ? "Regresar" : "Confirmar"}
          </div>
        ))}
      </div>

      <Input label="Fecha" type="date" value={saleDate} onChange={e => setSaleDate(e.target.value)} />
      <Select label="Quien vendio" value={sellerId} onChange={e => setSellerId(e.target.value)} options={sellers.map(p => ({ value: p.id, label: `${p.name} · ${roleLabels[p.role]} · ${getGroupName(state, p.groupId)}` }))} />

      {step === "select" && (
        <>
          <div style={{ background: "#111318", border: "1px solid #1e2028", borderRadius: 12, padding: 12, marginBottom: 12 }}>
            <Input
              label="Codigo de barras"
              value={barcode}
              onChange={e => setBarcode(e.target.value)}
              onKeyDown={e => {
                if (e.key === "Enter") scanBarcode(barcode);
              }}
              placeholder="Escanea con lector USB o escribe el codigo"
            />
            <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
              <Btn small onClick={() => scanBarcode(barcode)}>Agregar por codigo</Btn>
            </div>
            <BarcodeScanner onScan={scanBarcode} />
            {scanMessage && <div style={{ color: scanMessage.includes("agregado") ? "#34d399" : "#f59e0b", fontSize: 12 }}>{scanMessage}</div>}
          </div>
          <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 12 }}>¿Cuánto llevaste hoy?</div>
          {state.products.map(p => (
            <div key={p.id} style={{ background: "#111318", border: "1px solid #1e2028", borderRadius: 10, padding: "12px 14px", marginBottom: 8, display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ color: catColor[p.category] }}><Icon name={catIcon[p.category] || "package"} size={14} /></span>
              <div style={{ flex: 1 }}>
                <div style={{ color: "#d1d5db", fontSize: 13, fontWeight: 600 }}>{p.name}</div>
                <div style={{ color: "#4b5563", fontSize: 11 }}>Stock: {p.stock} · {fmt(p.price)}</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <button onClick={() => setTaken(t => ({ ...t, [p.id]: Math.max(0, (t[p.id] || 0) - 1) }))} style={{ background: "#1e2028", border: "none", borderRadius: 6, padding: "4px 10px", color: "#9ca3af", cursor: "pointer", fontSize: 16 }}>−</button>
                <span style={{ color: "#f1f5f9", fontWeight: 700, minWidth: 24, textAlign: "center" }}>{taken[p.id] || 0}</span>
                <button onClick={() => setTaken(t => ({ ...t, [p.id]: Math.min(p.stock, (t[p.id] || 0) + 1) }))} style={{ background: "#1e2028", border: "none", borderRadius: 6, padding: "4px 10px", color: "#9ca3af", cursor: "pointer", fontSize: 16 }}>+</button>
              </div>
            </div>
          ))}
          <div style={{ background: "#1a1d24", borderRadius: 10, padding: 12, marginBottom: 16, display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "#6b7280", fontSize: 13 }}>Total si vendes todo:</span>
            <span style={{ color: "#a78bfa", fontWeight: 700 }}>{fmt(totalTaken)}</span>
          </div>
          <Btn full onClick={() => setStep("return")} disabled={Object.values(taken).every(v => !v)}>Siguiente: Registrar Regreso →</Btn>
        </>
      )}

      {step === "return" && (
        <>
          <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 12 }}>¿Cuánto regresaste sin vender? (Deja en 0 si vendiste todo)</div>
          {Object.entries(taken).filter(([_, qty]) => qty > 0).map(([id, takenQty]) => {
            const p = state.products.find(p => p.id === parseInt(id));
            if (!p) return null;
            return (
              <div key={id} style={{ background: "#111318", border: "1px solid #1e2028", borderRadius: 10, padding: "12px 14px", marginBottom: 8, display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ color: catColor[p.category] }}><Icon name={catIcon[p.category] || "package"} size={14} /></span>
                <div style={{ flex: 1 }}>
                  <div style={{ color: "#d1d5db", fontSize: 13, fontWeight: 600 }}>{p.name}</div>
                  <div style={{ color: "#4b5563", fontSize: 11 }}>Llevaste: {takenQty} · Vendidos: {takenQty - (returned[id] || 0)}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <button onClick={() => setReturned(r => ({ ...r, [id]: Math.max(0, (r[id] || 0) - 1) }))} style={{ background: "#1e2028", border: "none", borderRadius: 6, padding: "4px 10px", color: "#9ca3af", cursor: "pointer", fontSize: 16 }}>−</button>
                  <span style={{ color: "#f97316", fontWeight: 700, minWidth: 24, textAlign: "center" }}>{returned[id] || 0}</span>
                  <button onClick={() => setReturned(r => ({ ...r, [id]: Math.min(takenQty, (r[id] || 0) + 1) }))} style={{ background: "#1e2028", border: "none", borderRadius: 6, padding: "4px 10px", color: "#9ca3af", cursor: "pointer", fontSize: 16 }}>+</button>
                </div>
              </div>
            );
          })}
          <Btn full onClick={() => setStep("confirm")}>Siguiente: Confirmar →</Btn>
          <div style={{ marginTop: 8 }}><Btn full variant="secondary" onClick={() => setStep("select")}>← Atrás</Btn></div>
        </>
      )}

      {step === "confirm" && (
        <>
          <div style={{ background: "#111318", border: "1px solid #1e2028", borderRadius: 12, padding: 16, marginBottom: 16 }}>
            <div style={{ fontSize: 13, color: "#6b7280", marginBottom: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>Resumen de Venta</div>
            <div style={{ background: "#1a1d24", borderRadius: 10, padding: 10, marginBottom: 10, fontSize: 12, color: "#9ca3af" }}>
              Vendedor: <span style={{ color: "#f1f5f9", fontWeight: 700 }}>{seller.name}</span> · {getGroupName(state, seller.groupId)}
            </div>
            {Object.entries(soldItems).map(([id, qty]) => {
              const p = state.products.find(p => p.id === parseInt(id));
              return p ? (
                <div key={id} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #1a1d24", fontSize: 13 }}>
                  <span style={{ color: "#d1d5db" }}>{p.name} ×{qty}</span>
                  <span style={{ color: "#a78bfa" }}>{fmt(p.price * qty)}</span>
                </div>
              ) : null;
            })}
            <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                <span style={{ color: "#6b7280" }}>Ganancia Bruta:</span>
                <span style={{ color: "#34d399", fontWeight: 700 }}>{fmt(grossRevenue)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                <span style={{ color: "#6b7280" }}>Costo total:</span>
                <span style={{ color: "#f87171" }}>−{fmt(totalCost)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, borderTop: "1px solid #2a2d35", paddingTop: 8 }}>
                <span style={{ color: "#f1f5f9", fontWeight: 600 }}>Ganancia Neta:</span>
                <span style={{ color: "#a78bfa", fontWeight: 800 }}>{fmt(netProfit)}</span>
              </div>
            </div>
          </div>
          <Input label="Efectivo extra / diferencia ($)" type="number" value={extraCash} onChange={e => setExtraCash(e.target.value)} placeholder="0.00" />
          <Btn full variant="success" onClick={confirmSale}>✓ Confirmar y Registrar Venta</Btn>
          <div style={{ marginTop: 8 }}><Btn full variant="secondary" onClick={() => setStep("return")}>← Atrás</Btn></div>
        </>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════
// HISTORY
// ═══════════════════════════════════════════════════
function History({ state, setState }) {
  const [expanded, setExpanded] = useState(null);
  const sorted = [...state.salesHistory].sort((a, b) => b.id - a.id);

  const deleteEntry = (id) => {
    // Restore stock and cashbox
    const entry = state.salesHistory.find(s => s.id === id);
    if (!entry) return;
    setState(s => ({
      ...s,
      salesHistory: s.salesHistory.filter(x => x.id !== id),
      products: s.products.map(p => {
        const item = entry.items.find(i => i.productId === p.id);
        return item ? { ...p, stock: p.stock + item.qty, totalSold: Math.max(0, p.totalSold - item.qty), revenue: Math.max(0, p.revenue - item.revenue) } : p;
      }),
      cashbox: { ...s.cashbox, total: s.cashbox.total - entry.grossRevenue - (entry.extra || 0) }
    }));
  };

  return (
    <div>
      <div style={{ fontSize: 20, fontWeight: 800, color: "#f1f5f9", marginBottom: 16 }}>Historial de Ventas</div>
      {sorted.length === 0 ? (
        <div style={{ color: "#4b5563", textAlign: "center", padding: "40px 0", fontSize: 14 }}>Sin ventas registradas</div>
      ) : sorted.map(sale => (
        <div key={sale.id} style={{ background: "#111318", border: "1px solid #1e2028", borderRadius: 12, marginBottom: 8, overflow: "hidden" }}>
          <div style={{ padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }} onClick={() => setExpanded(expanded === sale.id ? null : sale.id)}>
            <div>
              <div style={{ color: "#d1d5db", fontWeight: 600, fontSize: 14 }}>{sale.date}</div>
              <div style={{ color: "#4b5563", fontSize: 12 }}>{sale.items.length} productos · {sale.sellerName || "Juan"}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ color: "#34d399", fontWeight: 700 }}>{fmt(sale.grossRevenue)}</div>
              <div style={{ color: "#a78bfa", fontSize: 12 }}>Neta: {fmt(sale.netProfit)}</div>
            </div>
          </div>
          {expanded === sale.id && (
            <div style={{ borderTop: "1px solid #1a1d24", padding: "12px 16px" }}>
              {sale.items.map((item, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "4px 0", color: "#9ca3af" }}>
                  <span>{item.name} ×{item.qty}</span>
                  <span style={{ color: "#d1d5db" }}>{fmt(item.revenue)}</span>
                </div>
              ))}
              {sale.extra > 0 && <div style={{ fontSize: 12, color: "#f59e0b", marginTop: 4 }}>Extra: +{fmt(sale.extra)}</div>}
              <div style={{ marginTop: 10 }}>
                <Btn small variant="danger" onClick={() => deleteEntry(sale.id)}>Eliminar entrada</Btn>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════
// CASHBOX
// ═══════════════════════════════════════════════════
function Cashbox({ state, setState }) {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ amount: "", concept: "", type: "gasto" });

  const addMovement = () => {
    const amt = parseFloat(form.amount);
    if (!amt) return;
    setState(s => ({
      ...s,
      cashbox: {
        ...s.cashbox,
        total: form.type === "ingreso" ? s.cashbox.total + amt : s.cashbox.total - amt,
        expenses: form.type === "gasto" ? s.cashbox.expenses + amt : s.cashbox.expenses,
      }
    }));
    setModal(null);
    setForm({ amount: "", concept: "", type: "gasto" });
  };

  const setCash = () => {
    const amt = parseFloat(form.amount);
    if (isNaN(amt)) return;
    setState(s => ({ ...s, cashbox: { ...s.cashbox, total: amt } }));
    setModal(null);
  };

  const { total, reinvestment, expenses } = state.cashbox;
  const weekSales = state.salesHistory.filter(s => s.date >= weekAgo());
  const weekGross = weekSales.reduce((a, s) => a + s.grossRevenue, 0);
  const weekNet = weekSales.reduce((a, s) => a + s.netProfit, 0);
  const payoutSummary = getPayoutSummary(state, weekSales);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div style={{ fontSize: 20, fontWeight: 800, color: "#f1f5f9" }}>Caja</div>
        <div style={{ display: "flex", gap: 8 }}>
          <Btn small variant="secondary" onClick={() => { setForm({ amount: total.toString(), concept: "", type: "ajuste" }); setModal("set"); }}>Ajustar</Btn>
          <Btn small onClick={() => setModal("move")}>+ Movimiento</Btn>
        </div>
      </div>

      <div style={{ background: "linear-gradient(135deg, #4c1d95, #2e1065)", borderRadius: 16, padding: 20, marginBottom: 12, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -20, right: -20, width: 100, height: 100, background: "#ffffff10", borderRadius: "50%" }} />
        <div style={{ fontSize: 12, color: "#c4b5fd", letterSpacing: "0.08em", textTransform: "uppercase", fontWeight: 600 }}>Efectivo en Caja</div>
        <div style={{ fontSize: 38, fontWeight: 800, color: "#fff", letterSpacing: "-0.03em", marginTop: 4 }}>{fmt(total)}</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 16 }}>
        <div style={{ background: "#111318", border: "1px solid #1e2028", borderRadius: 12, padding: 12, textAlign: "center" }}>
          <div style={{ fontSize: 10, color: "#6b7280", marginBottom: 4 }}>REINVERSIÓN</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#38bdf8" }}>{fmt(reinvestment)}</div>
        </div>
        <div style={{ background: "#111318", border: "1px solid #1e2028", borderRadius: 12, padding: 12, textAlign: "center" }}>
          <div style={{ fontSize: 10, color: "#6b7280", marginBottom: 4 }}>GASTOS</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#f87171" }}>{fmt(expenses)}</div>
        </div>
        <div style={{ background: "#111318", border: "1px solid #1e2028", borderRadius: 12, padding: 12, textAlign: "center" }}>
          <div style={{ fontSize: 10, color: "#6b7280", marginBottom: 4 }}>VENTAS/SEM</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#34d399" }}>{fmt(weekGross)}</div>
        </div>
      </div>

      <div style={{ background: "#111318", border: "1px solid #1e2028", borderRadius: 14, padding: 16 }}>
        <div style={{ fontSize: 12, color: "#6b7280", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>Resumen Financiero</div>
        {[
          { label: "Ganancia Bruta (semana)", value: weekGross, color: "#34d399" },
          { label: "Ganancia Neta (semana)", value: weekNet, color: "#a78bfa" },
          { label: "Pagos calculados", value: payoutSummary.payouts, color: "#f59e0b" },
          { label: "Libre despues de pagos", value: payoutSummary.remaining, color: payoutSummary.remaining < 0 ? "#f87171" : "#38bdf8" },
        ].map((row, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: i < 3 ? "1px solid #1a1d24" : "none" }}>
            <span style={{ color: "#9ca3af", fontSize: 13 }}>{row.label}</span>
            <span style={{ color: row.color, fontWeight: 700, fontSize: 14 }}>{fmt(row.value)}</span>
          </div>
        ))}
      </div>

      {modal === "move" && (
        <Modal title="Registrar Movimiento" onClose={() => setModal(null)}>
          <Select label="Tipo" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} options={[{ value: "gasto", label: "Gasto / Salida" }, { value: "ingreso", label: "Ingreso Extra" }]} />
          <Input label="Monto ($)" type="number" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} placeholder="0.00" />
          <Input label="Concepto" value={form.concept} onChange={e => setForm(f => ({ ...f, concept: e.target.value }))} placeholder="Ej. Chamoy, transporte..." />
          <Btn full onClick={addMovement}>Registrar</Btn>
        </Modal>
      )}

      {modal === "set" && (
        <Modal title="Ajustar Caja" onClose={() => setModal(null)}>
          <div style={{ fontSize: 13, color: "#6b7280", marginBottom: 12 }}>Ingresa el monto real en caja para cuadrar.</div>
          <Input label="Monto real ($)" type="number" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
          <Btn full onClick={setCash}>Ajustar Caja</Btn>
        </Modal>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════
// REPORTS
// ═══════════════════════════════════════════════════
function Reports({ state }) {
  const [range, setRange] = useState("week");

  const getStartDate = () => {
    if (range === "today") return today();
    if (range === "week") return weekAgo();
    const d = new Date(); d.setDate(1);
    return d.toISOString().split("T")[0];
  };

  const sales = state.salesHistory.filter(s => s.date >= getStartDate());
  const grossRevenue = sales.reduce((a, s) => a + s.grossRevenue, 0);
  const netProfit = sales.reduce((a, s) => a + s.netProfit, 0);
  const payoutSummary = getPayoutSummary(state, sales);

  const productStats = {};
  sales.forEach(s => s.items.forEach(item => {
    if (!productStats[item.productId]) productStats[item.productId] = { name: item.name, qty: 0, revenue: 0, profit: 0 };
    productStats[item.productId].qty += item.qty;
    productStats[item.productId].revenue += item.revenue;
    productStats[item.productId].profit += item.profit;
  }));

  const topSellers = Object.values(productStats).sort((a, b) => b.revenue - a.revenue);

  const slowProducts = state.products.filter(p => !productStats[p.id] || productStats[p.id].qty < 3).map(p => p.name);

  return (
    <div>
      <div style={{ fontSize: 20, fontWeight: 800, color: "#f1f5f9", marginBottom: 16 }}>Reportes</div>

      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {[{ k: "today", l: "Hoy" }, { k: "week", l: "Semana" }, { k: "month", l: "Mes" }].map(r => (
          <button key={r.k} onClick={() => setRange(r.k)} style={{ flex: 1, background: range === r.k ? "#7c3aed" : "#1e2028", border: "none", borderRadius: 8, padding: "8px 4px", color: range === r.k ? "#fff" : "#6b7280", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>{r.l}</button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
        <StatCard label="G. Bruta" value={fmt(grossRevenue)} icon="trend" accent="#34d399" />
        <StatCard label="G. Neta" value={fmt(netProfit)} icon="dollar" accent="#a78bfa" />
        <StatCard label="Pagos" value={fmt(payoutSummary.payouts)} icon="users" accent="#f59e0b" />
        <StatCard label="Libre" value={fmt(payoutSummary.remaining)} icon="chart" accent="#38bdf8" />
      </div>

      <div style={{ background: "#111318", border: "1px solid #1e2028", borderRadius: 14, padding: 16, marginBottom: 10 }}>
        <div style={{ fontSize: 12, color: "#6b7280", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>Pagos por Persona</div>
        {payoutSummary.rows.map(person => (
          <div key={person.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #1a1d24" }}>
            <div>
              <div style={{ color: "#d1d5db", fontSize: 13 }}>{person.name}</div>
              <div style={{ color: "#4b5563", fontSize: 11 }}>{roleLabels[person.role]} · {person.groupName} · base {fmt(person.baseProfit)}</div>
            </div>
            <div style={{ color: roleColors[person.role], fontWeight: 700, fontSize: 14 }}>{fmt(person.payout)}</div>
          </div>
        ))}
      </div>

      <div style={{ background: "#111318", border: "1px solid #1e2028", borderRadius: 14, padding: 16, marginBottom: 10 }}>
        <div style={{ fontSize: 12, color: "#6b7280", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>Productos Más Vendidos</div>
        {topSellers.length === 0 ? (
          <div style={{ color: "#4b5563", fontSize: 13 }}>Sin datos en este periodo</div>
        ) : topSellers.map((p, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: i < topSellers.length - 1 ? "1px solid #1a1d24" : "none" }}>
            <div>
              <div style={{ color: "#d1d5db", fontSize: 13 }}>{p.name}</div>
              <div style={{ color: "#4b5563", fontSize: 11 }}>{p.qty} unidades</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ color: "#34d399", fontSize: 13, fontWeight: 600 }}>{fmt(p.revenue)}</div>
              <div style={{ color: "#a78bfa", fontSize: 11 }}>Ganancia: {fmt(p.profit)}</div>
            </div>
          </div>
        ))}
      </div>

      {slowProducts.length > 0 && (
        <div style={{ background: "#111318", border: "1px solid #1e2028", borderRadius: 14, padding: 16, marginBottom: 10 }}>
          <div style={{ fontSize: 12, color: "#6b7280", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>Productos Lentos</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {slowProducts.map(n => <Badge key={n} label={n} color="#6b7280" />)}
          </div>
        </div>
      )}

      <div style={{ background: "#111318", border: "1px solid #1e2028", borderRadius: 14, padding: 16 }}>
        <div style={{ fontSize: 12, color: "#6b7280", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>Recomendaciones</div>
        {netProfit > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ background: "#1a2e1a", borderRadius: 10, padding: 12, fontSize: 13, color: "#86efac" }}>
              💰 Reinvierte {fmt(netProfit * 0.6)} para reponer inventario base.
            </div>
            {slowProducts.length > 0 && (
              <div style={{ background: "#1c1917", borderRadius: 10, padding: 12, fontSize: 13, color: "#d6d3d1" }}>
                🔻 Considera reducir stock de: {slowProducts.slice(0, 3).join(", ")}.
              </div>
            )}
            {topSellers[0] && (
              <div style={{ background: "#1a1a2e", borderRadius: 10, padding: 12, fontSize: 13, color: "#a5b4fc" }}>
                🔥 {topSellers[0].name} es tu mejor producto. Asegura tener stock suficiente.
              </div>
            )}
          </div>
        ) : (
          <div style={{ color: "#4b5563", fontSize: 13 }}>Registra ventas para ver recomendaciones.</div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════
// PARTNER SETTINGS
// ═══════════════════════════════════════════════════
function Settings({ state, setState }) {
  const [userPct, setUserPct] = useState(state.partnerSplit.user);
  const [chamoy, setChamoy] = useState(state.sauces.chamoy);
  const [valentina, setValentina] = useState(state.sauces.valentina);
  const [peopleForm, setPeopleForm] = useState({ name: "", role: "socio", groupId: state.groups?.[0]?.id || "principal", profitPct: 30, fixedSalary: 0 });
  const [groupName, setGroupName] = useState("");

  const saveSplit = () => {
    const partner = 100 - userPct;
    setState(s => ({
      ...s,
      partnerSplit: { user: +userPct, partner },
      people: s.people.map(p => {
        if (p.id === "owner") return { ...p, profitPct: +userPct };
        if (p.id === "partner") return { ...p, profitPct: partner };
        return p;
      }),
    }));
  };

  const addPerson = () => {
    if (!peopleForm.name.trim()) return;
    setState(s => ({
      ...s,
      people: [
        ...(s.people || []),
        {
          ...peopleForm,
          id: Date.now().toString(),
          name: peopleForm.name.trim(),
          profitPct: Number(peopleForm.profitPct || 0),
          fixedSalary: Number(peopleForm.fixedSalary || 0),
          active: true,
        },
      ],
    }));
    setPeopleForm({ name: "", role: "socio", groupId: state.groups?.[0]?.id || "principal", profitPct: 30, fixedSalary: 0 });
  };

  const updatePerson = (id, patch) => {
    setState(s => ({
      ...s,
      people: s.people.map(p => p.id === id ? { ...p, ...patch } : p),
    }));
  };

  const removePerson = (id) => {
    setState(s => ({ ...s, people: s.people.filter(p => p.id !== id) }));
  };

  const addGroup = () => {
    const name = groupName.trim();
    if (!name) return;
    setState(s => ({ ...s, groups: [...(s.groups || []), { id: Date.now().toString(), name }] }));
    setGroupName("");
  };

  const removeGroup = (id) => {
    setState(s => {
      const groups = s.groups.filter(g => g.id !== id);
      const fallback = groups[0]?.id || "principal";
      return {
        ...s,
        groups,
        people: s.people.map(p => p.groupId === id ? { ...p, groupId: fallback } : p),
      };
    });
  };

  const saveSauces = () => {
    setState(s => ({ ...s, sauces: { chamoy, valentina } }));
  };

  const resetAll = () => {
    if (confirm("¿Borrar TODOS los datos y empezar desde cero?")) {
      localStorage.removeItem("escuelaNegocio_v2");
      window.location.reload();
    }
  };

  return (
    <div>
      <div style={{ fontSize: 20, fontWeight: 800, color: "#f1f5f9", marginBottom: 16 }}>Configuración</div>

      <div style={{ background: "#111318", border: "1px solid #1e2028", borderRadius: 14, padding: 16, marginBottom: 12 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: "#d1d5db", marginBottom: 12 }}>Personas, Rangos y Grupos</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <Input label="Nombre" value={peopleForm.name} onChange={e => setPeopleForm(f => ({ ...f, name: e.target.value }))} placeholder="Ej. Socio Campus Norte" />
          <Select label="Rango" value={peopleForm.role} onChange={e => setPeopleForm(f => ({ ...f, role: e.target.value }))} options={[
            { value: "jefe", label: "Jefe - gana de todas las ventas" },
            { value: "socio", label: "Socio - gana de sus ventas" },
            { value: "trabajador", label: "Trabajador - sueldo fijo" },
          ]} />
          <Select label="Grupo" value={peopleForm.groupId} onChange={e => setPeopleForm(f => ({ ...f, groupId: e.target.value }))} options={(state.groups || []).map(g => ({ value: g.id, label: g.name }))} />
          {peopleForm.role === "trabajador" ? (
            <Input label="Sueldo fijo ($)" type="number" value={peopleForm.fixedSalary} onChange={e => setPeopleForm(f => ({ ...f, fixedSalary: e.target.value }))} />
          ) : (
            <Input label="Porcentaje (%)" type="number" value={peopleForm.profitPct} onChange={e => setPeopleForm(f => ({ ...f, profitPct: e.target.value }))} />
          )}
        </div>
        <Btn full onClick={addPerson}>Agregar Persona</Btn>
        <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
          {(state.people || []).map(person => (
            <div key={person.id} style={{ background: "#1a1d24", borderRadius: 12, padding: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginBottom: 10 }}>
                <div>
                  <div style={{ color: "#f1f5f9", fontWeight: 700, fontSize: 14 }}>{person.name}</div>
                  <div style={{ color: roleColors[person.role], fontSize: 11 }}>{roleLabels[person.role]} · {getGroupName(state, person.groupId)}</div>
                </div>
                <Btn small variant={person.active === false ? "success" : "danger"} onClick={() => updatePerson(person.id, { active: person.active === false })}>{person.active === false ? "Activar" : "Pausar"}</Btn>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <Input label="Nombre" value={person.name} onChange={e => updatePerson(person.id, { name: e.target.value })} />
                <Select label="Rango" value={person.role} onChange={e => updatePerson(person.id, { role: e.target.value })} options={[{ value: "jefe", label: "Jefe" }, { value: "socio", label: "Socio" }, { value: "trabajador", label: "Trabajador" }]} />
                <Select label="Grupo" value={person.groupId} onChange={e => updatePerson(person.id, { groupId: e.target.value })} options={(state.groups || []).map(g => ({ value: g.id, label: g.name }))} />
                {person.role === "trabajador" ? <Input label="Sueldo fijo ($)" type="number" value={person.fixedSalary} onChange={e => updatePerson(person.id, { fixedSalary: Number(e.target.value || 0) })} /> : <Input label="Porcentaje (%)" type="number" value={person.profitPct} onChange={e => updatePerson(person.id, { profitPct: Number(e.target.value || 0) })} />}
              </div>
              <Btn small variant="danger" onClick={() => removePerson(person.id)}>Quitar Persona</Btn>
            </div>
          ))}
        </div>
      </div>

      <div style={{ background: "#111318", border: "1px solid #1e2028", borderRadius: 14, padding: 16, marginBottom: 12 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: "#d1d5db", marginBottom: 12 }}>Grupos / Escuelas</div>
        <Input label="Nombre del grupo" value={groupName} onChange={e => setGroupName(e.target.value)} placeholder="Ej. Escuela Norte" />
        <Btn full onClick={addGroup}>Agregar Grupo</Btn>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
          {(state.groups || []).map(group => (
            <button key={group.id} onClick={() => (state.groups.length > 1 ? removeGroup(group.id) : null)} style={{ background: "#1a1d24", border: "1px solid #2a2d35", borderRadius: 8, color: "#d1d5db", padding: "6px 10px", cursor: state.groups.length > 1 ? "pointer" : "default" }}>
              {group.name}
            </button>
          ))}
        </div>
      </div>

      <div style={{ background: "#111318", border: "1px solid #1e2028", borderRadius: 14, padding: 16, marginBottom: 12 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: "#d1d5db", marginBottom: 12 }}>Reparto con Socio</div>
        <div style={{ marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ fontSize: 12, color: "#6b7280" }}>Tu parte</span>
            <span style={{ fontSize: 14, color: "#a78bfa", fontWeight: 700 }}>{userPct}%</span>
          </div>
          <input type="range" min="10" max="90" value={userPct} onChange={e => setUserPct(+e.target.value)} style={{ width: "100%", accentColor: "#7c3aed" }} />
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
            <span style={{ fontSize: 11, color: "#4b5563" }}>10%</span>
            <span style={{ fontSize: 11, color: "#4b5563" }}>90%</span>
          </div>
        </div>
        <div style={{ background: "#1a1d24", borderRadius: 10, padding: 10, display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
          <span style={{ fontSize: 13, color: "#9ca3af" }}>Socio recibe:</span>
          <span style={{ fontSize: 14, color: "#34d399", fontWeight: 700 }}>{100 - userPct}%</span>
        </div>
        <Btn full onClick={saveSplit}>Guardar Reparto</Btn>
      </div>

      <div style={{ background: "#111318", border: "1px solid #1e2028", borderRadius: 14, padding: 16, marginBottom: 12 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: "#d1d5db", marginBottom: 12 }}>Salsas y Condimentos</div>
        <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 10 }}>Chamoy (para gomitas)</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
          <Input label="Botellas" type="number" value={chamoy.bottles} onChange={e => setChamoy(c => ({ ...c, bottles: +e.target.value }))} />
          <Input label="ml usados" type="number" value={chamoy.usedMl} onChange={e => setChamoy(c => ({ ...c, usedMl: +e.target.value }))} />
        </div>
        <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 10 }}>Valentina (para papas)</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
          <Input label="Botellas" type="number" value={valentina.bottles} onChange={e => setValentina(c => ({ ...c, bottles: +e.target.value }))} />
          <Input label="ml usados" type="number" value={valentina.usedMl} onChange={e => setValentina(c => ({ ...c, usedMl: +e.target.value }))} />
        </div>
        <Btn full onClick={saveSauces} variant="secondary">Guardar Salsas</Btn>
      </div>

      <div style={{ background: "#111318", border: "1px solid #450a0a", borderRadius: 14, padding: 16 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: "#f87171", marginBottom: 8 }}>Zona Peligrosa</div>
        <div style={{ fontSize: 13, color: "#6b7280", marginBottom: 12 }}>Borra todos los datos y reinicia la aplicación.</div>
        <Btn full variant="danger" onClick={resetAll}>Resetear Todo</Btn>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════
export default function App() {
  const [state, setStateRaw] = useState(() => loadState());
  const [tab, setTab] = useState("dashboard");

  const setState = useCallback((updater) => {
    setStateRaw(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      saveState(next);
      return next;
    });
  }, []);

  const tabs = [
    { id: "dashboard", icon: "home", label: "Inicio" },
    { id: "inventory", icon: "box", label: "Stock" },
    { id: "sales", icon: "cart", label: "Vender" },
    { id: "history", icon: "eye", label: "Historial" },
    { id: "cashbox", icon: "dollar", label: "Caja" },
    { id: "reports", icon: "chart", label: "Reportes" },
    { id: "settings", icon: "settings", label: "Config" },
  ];

  const renderTab = () => {
    const props = { state, setState };
    switch (tab) {
      case "dashboard": return <Dashboard {...props} />;
      case "inventory": return <Inventory {...props} />;
      case "sales": return <Sales {...props} />;
      case "history": return <History {...props} />;
      case "cashbox": return <Cashbox {...props} />;
      case "reports": return <Reports {...props} />;
      case "settings": return <Settings {...props} />;
      default: return null;
    }
  };

  return (
    <div style={{ background: "#0a0b0f", minHeight: "100vh", fontFamily: "'DM Sans', 'Segoe UI', sans-serif", color: "#f1f5f9", paddingBottom: 80 }}>
      <style>{`
        * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
        input[type=number]::-webkit-inner-spin-button { opacity: 1; }
        ::-webkit-scrollbar { width: 0; }
        select option { background: #1a1d24; }
      `}</style>

      {/* Top bar */}
      <div style={{ position: "sticky", top: 0, background: "#0a0b0f", borderBottom: "1px solid #1e2028", padding: "12px 16px 10px", zIndex: 50, display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 28, height: 28, background: "linear-gradient(135deg, #7c3aed, #2563eb)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🏫</div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 800, color: "#f1f5f9", letterSpacing: "-0.01em" }}>Negocio Escolar</div>
          <div style={{ fontSize: 10, color: "#4b5563" }}>Lun–Vie · 7:00–13:20</div>
        </div>
        <div style={{ marginLeft: "auto", background: "#1a1d24", borderRadius: 8, padding: "4px 10px", fontSize: 11, color: "#a78bfa", fontWeight: 600 }}>
          {fmt(state.cashbox.total)}
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: "16px 16px 0" }}>
        {renderTab()}
      </div>

      {/* Bottom nav */}
      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#0f1117", borderTop: "1px solid #1e2028", display: "flex", padding: "8px 0 10px", zIndex: 50 }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{ flex: 1, background: "none", border: "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 3, color: tab === t.id ? "#a78bfa" : "#4b5563", transition: "color 0.15s", padding: "4px 0" }}>
            <Icon name={t.icon} size={tab === t.id ? 20 : 18} />
            <span style={{ fontSize: 9, fontWeight: tab === t.id ? 700 : 400, letterSpacing: "0.03em" }}>{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
