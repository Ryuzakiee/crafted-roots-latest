export default function LacquerStripe({ className = "my-6", height = "h-2" }) {
  return (
    <div className={`w-full overflow-hidden flex ${height} ${className} shadow-sm rounded-full`}>
      <div className="flex-1 bg-peacock" title="Peacock Blue/Green" />
      <div className="flex-1 bg-turmeric" title="Turmeric Gold" />
      <div className="flex-1 bg-vermilion" title="Vermilion Red" />
      <div className="flex-1 bg-bark" title="Deep Bark Brown" />
    </div>
  );
}
