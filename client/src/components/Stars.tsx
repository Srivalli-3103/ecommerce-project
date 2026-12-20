export default function Stars({ value, count }: { value: number; count?: number }) {
  const r = Math.round(value);
  return (
    <span className="stars" title={`${value} / 5`}>
      {'★'.repeat(r)}
      {'☆'.repeat(5 - r)}
      {count !== undefined && <small> ({count})</small>}
    </span>
  );
}
