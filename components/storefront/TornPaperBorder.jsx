export default function TornPaperBorder({ position = "bottom", fill = "#faf7f2", flip = false }) {
  return (
    <div
      className={`w-full overflow-hidden leading-none z-10 pointer-events-none ${
        position === "top" ? "-mt-1 mb-0" : "-mb-1 mt-0"
      } ${flip ? "transform rotate-180" : ""}`}
    >
      <svg
        className="relative block w-full h-8 sm:h-12 md:h-16"
        viewBox="0 0 1200 120"
        preserveAspectRatio="none"
      >
        <path
          d="M0,0 C150,90 350,-40 500,45 C650,130 900,10 1200,60 L1200,120 L0,120 Z"
          fill={fill}
        />
      </svg>
    </div>
  );
}
