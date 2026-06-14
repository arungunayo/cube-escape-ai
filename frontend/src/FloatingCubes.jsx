export default function FloatingCubes() {
  return (
    <div className="floating-cubes">
      {Array.from({ length: 12 }, (_, i) => (
        <div key={i} className={`cube cube-${i + 1}`} />
      ))}
    </div>
  );
}