"use client";

import React, { useEffect, useState } from "react";

type Camera = {
  _id?: string;
  id?: string;
  cameraId?: string;
  name?: string;
  title?: string;
  location?: string;
  // thêm field khác nếu API trả về
};

export default function CameraDashboard() {
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(Date.now()); // used to bust image cache
  const [selected, setSelected] = useState<Camera | null>(null); // selected camera for modal

  // If you use next.config.js rewrite: set API_BASE = '/api/proxy/api/cameras'
  const API_BASE = "/api/proxy/api/cameras";

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        setLoading(true);
        const res = await fetch(API_BASE + "/");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (mounted) setCameras(Array.isArray(data) ? data : []);
      } catch (err: any) {
        if (mounted) setError(err?.message ?? String(err));
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    // cleanup: set mounted false (use block so TypeScript infers () => void)
    return () => { mounted = false; };
  }, [API_BASE]);

  // refresh tick every 5 seconds to reload snapshot images (cache-busting query)
  useEffect(() => {
    const id = setInterval(() => setTick(Date.now()), 5000);
    return () => { clearInterval(id); };
  }, []);

  function snapshotUrl(cameraId?: string) {
    if (!cameraId) return "/camera-placeholder.svg";
    // append timestamp to avoid caching
    return `${API_BASE}/${cameraId}/snapshot?t=${tick}`;
  }

  return (
    <div style={{ padding: 18, fontFamily: "Inter, system-ui, sans-serif" }}>
      <h1>Camera Dashboard</h1>
      <p style={{ color: "#444" }}>Tự động refresh snapshot mỗi 5s. Click ảnh để xem lớn.</p>

      {error && <div style={{ color: "crimson" }}>Lỗi khi load camera: {error}</div>}

      {loading ? (
        <div>Đang tải danh sách camera...</div>
      ) : (
        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
          {cameras.length === 0 && <div>Không có camera nào trả về.</div>}
          {cameras.map((cam) => {
            const id = cam._id ?? cam.id ?? cam.cameraId ?? "";
            return (
              <article key={id || Math.random()} style={{ background: "#fff", padding: 10, borderRadius: 10, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <div>
                    <h2 style={{ margin: 0, color: "#666" }}>{cam.name ?? cam.title ?? id}</h2>
                    <div style={{ fontSize: 12, color: "#666" }}>ID: {id || "—"}</div>
                  </div>
                  <div style={{ fontSize: 12, color: "#888" }}>{cam.location ?? ""}</div>
                </div>

                <img
                  src={snapshotUrl(id)}
                  alt={`Snapshot ${cam.name ?? id}`}
                  style={{ width: "100%", height: 180, objectFit: "cover", borderRadius: 8, cursor: "pointer", background: "#eee" }}
                  onClick={() => setSelected(cam)}
                  onError={(e) => {
                    // switch to SVG placeholder (no 404)
                    (e.currentTarget as HTMLImageElement).src = "/camera-placeholder.svg";
                  }}
                />

                <div style={{ marginTop: 8, display: "flex", justifyContent: "space-between", fontSize: 12, color: "#666" }}>
                  <div>Updated: {new Date(tick).toLocaleTimeString()}</div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => setTick(Date.now())}>Refresh</button>
                    <a href={snapshotUrl(id)} target="_blank" rel="noreferrer">
                      Open
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selected && (
        <div
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center" }}
          onClick={() => setSelected(null)}
        >
          <div style={{ background: "#fff", padding: 12, borderRadius: 8, maxWidth: "90%", maxHeight: "90%" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <strong>{selected.name ?? selected._id}</strong>
              <button onClick={() => setSelected(null)}>Close</button>
            </div>
            <img
              src={snapshotUrl(selected._id ?? selected.id ?? selected.cameraId)}
              alt="Large snapshot"
              style={{ maxWidth: "100%", maxHeight: "75vh", objectFit: "contain" }}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = "/camera-placeholder.svg";
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
