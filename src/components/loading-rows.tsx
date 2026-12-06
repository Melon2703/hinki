export function LoadingRows({ controls = 1 }: { controls?: number }) {
  return (
    <div className="catalog-list" aria-busy="true">
      {[0, 1].map((row) => (
        <div key={row} className="saved-row" aria-hidden="true">
          <span className="place-row-photo skeleton" />
          <div className="skeleton-copy">
            <span className="skeleton skeleton-line" />
            <span className="skeleton skeleton-line skeleton-short" />
          </div>
          {Array.from({ length: controls }, (_, index) => (
            <span key={index} className="skeleton skeleton-mark" />
          ))}
        </div>
      ))}
    </div>
  );
}
