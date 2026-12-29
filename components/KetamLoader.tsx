export default function KetamLoader({ label = "Preparing your journey" }: { label?: string }) {
  return (
    <main className="ketam-loading" role="status" aria-live="polite" aria-label="Loading KETAM MOTORS">
      <div className="ketam-loading-inner">
        <div className="ketam-gears" aria-hidden="true">
          <svg className="ketam-gear ketam-gear-large" viewBox="0 0 100 100">
            <defs><linearGradient id="ketamBlueGear" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#4778FF"/><stop offset="100%" stopColor="#123CCB"/></linearGradient></defs>
            <path d="M41.53,16.04 L43.92,15.53 L44.52,5.34 L55.48,5.34 L56.08,15.53 L58.47,16.04 L59.65,16.36 L61.97,17.11 L67.58,8.58 L77.08,14.06 L72.50,23.19 L74.31,24.82 L75.18,25.69 L76.81,27.50 L85.94,22.92 L91.42,32.42 L82.89,38.03 L83.64,40.35 L83.96,41.53 L84.47,43.92 L94.66,44.52 L94.66,55.48 L84.47,56.08 L83.96,58.47 L83.64,59.65 L82.89,61.97 L91.42,67.58 L85.94,77.08 L76.81,72.50 L75.18,74.31 L74.31,75.18 L72.50,76.81 L77.08,85.94 L67.58,91.42 L61.97,82.89 L59.65,83.64 L58.47,83.96 L56.08,84.47 L55.48,94.66 L44.52,94.66 L43.92,84.47 L41.53,83.96 L40.35,83.64 L38.03,82.89 L32.42,91.42 L22.92,85.94 L27.50,76.81 L25.69,75.18 L24.82,74.31 L23.19,72.50 L14.06,77.08 L8.58,67.58 L17.11,61.97 L16.36,59.65 L16.04,58.47 L15.53,56.08 L5.34,55.48 L5.34,44.52 L15.53,43.92 L16.04,41.53 L16.36,40.35 L17.11,38.03 L8.58,32.42 L14.06,22.92 L23.19,27.50 L24.82,25.69 L25.69,24.82 L27.50,23.19 L22.92,14.06 L32.42,8.58 L38.03,17.11 L40.35,16.36 Z" fill="url(#ketamBlueGear)" stroke="#8EACFF" strokeWidth="1.2"/>
            <circle cx="50" cy="50" r="22" fill="#0B101B" stroke="#8EACFF" strokeWidth="2"/><circle cx="50" cy="50" r="7" fill="#4778FF"/>
          </svg>
          <svg className="ketam-gear ketam-gear-small" viewBox="0 0 100 100">
            <defs><linearGradient id="ketamOrangeGear" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#FFAA78"/><stop offset="100%" stopColor="#FF7139"/></linearGradient></defs>
            <path d="M41.77,17.01 L44.10,16.52 L44.52,5.34 L55.48,5.34 L55.90,16.52 L58.23,17.01 L62.74,18.48 L64.90,19.44 L71.82,10.64 L80.69,17.09 L74.46,26.38 L76.05,28.15 L78.83,31.98 L80.02,34.04 L90.78,30.98 L94.17,41.41 L83.67,45.27 L83.92,47.63 L83.92,52.37 L83.67,54.73 L94.17,58.59 L90.78,69.02 L80.02,65.96 L78.83,68.02 L76.05,71.85 L74.46,73.62 L80.69,82.91 L71.82,89.36 L64.90,80.56 L62.74,81.52 L58.23,82.99 L55.90,83.48 L55.48,94.66 L44.52,94.66 L44.10,83.48 L41.77,82.99 L37.26,81.52 L35.10,80.56 L28.18,89.36 L19.31,82.91 L25.54,73.62 L23.95,71.85 L21.17,68.02 L19.98,65.96 L9.22,69.02 L5.83,58.59 L16.33,54.73 L16.08,52.37 L16.08,47.63 L16.33,45.27 L5.83,41.41 L9.22,30.98 L19.98,34.04 L21.17,31.98 L23.95,28.15 L25.54,26.38 L19.31,17.09 L28.18,10.64 L35.10,19.44 L37.26,18.48 Z" fill="url(#ketamOrangeGear)" stroke="#FFD0B8" strokeWidth="1.5"/>
            <circle cx="50" cy="50" r="21" fill="#17100D" stroke="#FFD0B8" strokeWidth="2"/><circle cx="50" cy="50" r="6" fill="#FF7139"/>
          </svg>
        </div>
        <div className="ketam-loading-wordmark">KETAM <span>MOTORS</span></div>
        <div className="ketam-loading-tagline">TRUST MOVES US</div>
        <div className="ketam-loading-track" aria-hidden="true"><i /></div>
        <div className="ketam-loading-caption">{label}</div>
      </div>
    </main>
  );
}
