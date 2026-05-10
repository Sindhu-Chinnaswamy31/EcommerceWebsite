export default function Loader({ fullPage = true }) {
  if (fullPage) {
    return (
      <div style={{
        display: "flex", flexDirection: "column", alignItems: "center",
        justifyContent: "center", minHeight: "60vh", gap: 16
      }}>
        <div style={{
          width: 48, height: 48,
          border: "3px solid var(--bg-gray)",
          borderTop: "3px solid var(--pink)",
          borderRadius: "50%",
          animation: "spin 0.8s linear infinite"
        }} />
        <p style={{ color: "var(--mid-gray)", fontSize: 14 }}>Loading...</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }
  return (
    <div style={{ display: "flex", justifyContent: "center", padding: 24 }}>
      <div style={{
        width: 32, height: 32,
        border: "3px solid var(--bg-gray)",
        borderTop: "3px solid var(--pink)",
        borderRadius: "50%",
        animation: "spin 0.8s linear infinite"
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
