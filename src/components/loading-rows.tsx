export function LoadingRows() {
  return (
    <div className="catalog-list" aria-busy="true">
      <div className="skeleton skeleton-row" />
      <div className="skeleton skeleton-row" />
    </div>
  );
}
