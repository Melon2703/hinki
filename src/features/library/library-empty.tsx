export function LibraryEmpty({ title, copy }: { title: string; copy: string }) {
  return (
    <div className="library-state">
      <h2 className="state-title">{title}</h2>
      <p className="state-copy">{copy}</p>
    </div>
  );
}
