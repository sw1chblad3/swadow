/** Скелетон для ленивых секций: держит ритм страницы, пока грузится чанк. */
export function SectionSkeleton(): JSX.Element {
  return (
    <div className="section-shell" role="status" aria-label="Загрузка секции">
      <div className="skeleton h-[46vh] min-h-[280px] w-full rounded-3xl" />
    </div>
  );
}