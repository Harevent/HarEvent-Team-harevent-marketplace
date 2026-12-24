export default function AdminPlaceholder({ title, moduleLabel }) {
  return (
    <section className="ad-panel">
      <div className="ad-panel-head">
        <div>
          <h2 className="ad-panel-title">{title}</h2>
          <p className="ad-panel-sub">{moduleLabel} module. This view is reserved in the admin panel structure.</p>
        </div>
        <span className="ad-badge is-pending">Planned module</span>
      </div>
      <div className="ad-empty" style={{ padding: "44px 22px" }}>
        <p style={{ margin: 0, color: "#2c0b1e", fontWeight: 600, fontSize: 15 }}>{title}</p>
        <p style={{ margin: "8px 0 0", color: "#7a7875", fontSize: 13 }}>
          This section is part of the finalized admin structure and will be connected to live data.
        </p>
      </div>
    </section>
  );
}
