import { ChartListProps } from "../types";

const ChartList = ({
  charts,
  selectedChart,
  onSelectChart,
}: ChartListProps) => {
  return (
    <div
      className="card mt-6"
      role="region"
      aria-labelledby="recent-charts-heading"
    >
      <h3
        id="recent-charts-heading"
        className="text-lg font-semibold text-gray-900 mb-4"
      >
        Recent Charts
      </h3>
      <div className="space-y-3" role="list" aria-label="Recent charts list">
        {charts.slice(0, 5).map((chart) => (
          <div
            key={chart.id}
            onClick={() => onSelectChart(chart)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelectChart(chart);
              }
            }}
            className={`p-3 rounded-lg border cursor-pointer transition-colors ${
              selectedChart?.id === chart.id
                ? "border-primary-500 bg-primary-50"
                : "border-gray-200 hover:border-gray-300"
            }`}
            role="listitem"
            tabIndex={0}
            aria-selected={selectedChart?.id === chart.id}
            aria-label={`Select chart: ${chart.title}`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">{chart.title}</p>
                <p className="text-sm text-gray-500">
                  {chart.generatedAt.toLocaleDateString()}
                </p>
              </div>
              <span
                className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded"
                aria-label={`Chart type: ${chart.type}`}
              >
                {chart.type}
              </span>
            </div>
          </div>
        ))}
        {charts.length === 0 && (
          <p className="text-gray-500 text-sm" role="status">
            No charts generated yet. Create your first chart above!
          </p>
        )}
      </div>
    </div>
  );
};

export default ChartList;
