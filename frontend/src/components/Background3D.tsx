export function Background3D() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-slate-50">
      <div className="app-bg-gradient absolute inset-0 opacity-80" />
      <div className="subtle-grid absolute inset-0 opacity-30" />
    </div>
  );
}
