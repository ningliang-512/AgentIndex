export default function PageTransition({ path, direction, children }) {
  return (
    <div className={`page-shell page-${direction}`} key={path} aria-live="polite">
      <div className="page-sheen" aria-hidden="true" />
      {children}
    </div>
  );
}
