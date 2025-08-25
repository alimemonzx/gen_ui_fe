import { useEffect, useState, useMemo } from "react";
import { ChartVisualizationProps } from "../types";
import type { Data, Layout, Config } from "plotly.js";
import type { PlotParams } from "react-plotly.js";

// Define types for dynamic imports
type PlotlyComponent = PlotParams;

const ChartVisualization = ({
  selectedChart,
  onChangeChartType,
  onDeleteChart,
}: ChartVisualizationProps) => {
  const [PlotComponent, setPlotComponent] =
    useState<React.ComponentType<PlotlyComponent> | null>(null);
  const [moduleLoading, setModuleLoading] = useState<boolean>(true);

  // Dynamically import Plotly
  useEffect(() => {
    const loadPlotly = async () => {
      try {
        const plotModule = await import("react-plotly.js");
        setPlotComponent(
          () =>
            plotModule.default as unknown as React.ComponentType<PlotlyComponent>
        );
        setModuleLoading(false);
      } catch (error) {
        console.error("Error loading Plotly:", error);
        setModuleLoading(false);
      }
    };

    loadPlotly();
  }, []);

  const generatePlotlyData = (chart: any): Data[] => {
    const { data, type } = chart;

    switch (type) {
      case "bar":
        const barColors = [
          "rgb(99, 102, 241)", // Indigo
          "rgb(16, 185, 129)", // Emerald
          "rgb(245, 158, 11)", // Amber
          "rgb(239, 68, 68)", // Red
          "rgb(147, 51, 234)", // Purple
          "rgb(59, 130, 246)", // Blue
          "rgb(34, 197, 94)", // Green
          "rgb(251, 146, 60)", // Orange
        ];

        return data.datasets.map((dataset: any, index: number) => ({
          x: data.labels,
          y: dataset.data,
          type: "bar",
          marker: {
            color: barColors[index % barColors.length],
          },
          name: dataset.label,
        }));

      case "line":
        // Generate colors for multiple datasets
        const lineColors = [
          "rgb(99, 102, 241)", // Indigo
          "rgb(16, 185, 129)", // Emerald
          "rgb(245, 158, 11)", // Amber
          "rgb(239, 68, 68)", // Red
          "rgb(147, 51, 234)", // Purple
          "rgb(59, 130, 246)", // Blue
          "rgb(34, 197, 94)", // Green
          "rgb(251, 146, 60)", // Orange
        ];

        return data.datasets.map((dataset: any, index: number) => ({
          x: data.labels,
          y: dataset.data,
          type: "scatter",
          mode: "lines+markers",
          line: {
            color: lineColors[index % lineColors.length],
            width: 3,
          },
          marker: {
            size: 6,
            color: lineColors[index % lineColors.length],
          },
          name: dataset.label,
        }));

      case "scatter":
        const scatterColors = [
          "rgb(99, 102, 241)", // Indigo
          "rgb(16, 185, 129)", // Emerald
          "rgb(245, 158, 11)", // Amber
          "rgb(239, 68, 68)", // Red
          "rgb(147, 51, 234)", // Purple
          "rgb(59, 130, 246)", // Blue
          "rgb(34, 197, 94)", // Green
          "rgb(251, 146, 60)", // Orange
        ];

        return data.datasets.map((dataset: any, index: number) => ({
          x: data.labels,
          y: dataset.data,
          type: "scatter",
          mode: "markers",
          marker: {
            size: 10,
            color: scatterColors[index % scatterColors.length],
            opacity: 0.8,
          },
          name: dataset.label,
        }));

      case "table":
        // For table, we'll return empty array as we'll handle it separately
        return [];

      default:
        return [];
    }
  };

  const generateLayout = (chart: any): Partial<Layout> => {
    const hasMultipleDatasets =
      chart.data.datasets && chart.data.datasets.length > 1;

    const baseLayout = {
      title: chart.title,
      font: {
        family: "Inter, system-ui, sans-serif",
        size: 14,
      },
      margin: {
        l: 60,
        r: 60,
        t: 60,
        b: hasMultipleDatasets ? 80 : 60, // More space for legend if multiple datasets
      },
      paper_bgcolor: "rgba(0,0,0,0)",
      plot_bgcolor: "rgba(0,0,0,0)",
      xaxis: {
        showgrid: true,
        gridcolor: "rgba(0,0,0,0.1)",
        zeroline: false,
      },
      yaxis: {
        showgrid: true,
        gridcolor: "rgba(0,0,0,0.1)",
        zeroline: false,
      },
      showlegend: hasMultipleDatasets,
      legend: hasMultipleDatasets
        ? {
            x: 0.5,
            y: -0.1,
            xanchor: "center" as const,
            orientation: "h" as const,
          }
        : undefined,
    };

    return baseLayout;
  };

  const plotData = useMemo(() => {
    return selectedChart ? generatePlotlyData(selectedChart) : [];
  }, [selectedChart]);

  const plotLayout = useMemo(() => {
    return selectedChart ? generateLayout(selectedChart) : {};
  }, [selectedChart]);

  const plotConfig: Partial<Config> = {
    displayModeBar: true,
    displaylogo: false,
    modeBarButtonsToRemove: ["pan2d", "lasso2d", "select2d"],
    responsive: true,
  };

  // Chart action handlers
  const handleDownloadChart = () => {
    if (PlotComponent && selectedChart) {
      // Create a temporary element to trigger download
      const element = document.createElement("a");
      const canvas = document.querySelector(
        ".js-plotly-plot canvas"
      ) as HTMLCanvasElement;
      if (canvas) {
        element.href = canvas.toDataURL("image/png");
        element.download = `${selectedChart.title
          .replace(/[^a-z0-9]/gi, "_")
          .toLowerCase()}.png`;
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
      }
    }
  };

  const chartTypes: Array<{ type: any; label: string; icon: string }> = [
    { type: "bar", label: "Bar Chart", icon: "📊" },
    { type: "line", label: "Line Chart", icon: "📈" },
    { type: "scatter", label: "Scatter Plot", icon: "⚫" },
    { type: "table", label: "Table", icon: "📋" },
  ];

  if (!selectedChart) {
    return (
      <div
        className="card h-full flex items-center justify-center"
        role="region"
        aria-label="Chart visualization area"
      >
        <div className="text-center py-12">
          <div className="text-indigo-400 mb-4" aria-hidden="true">
            <svg
              className="mx-auto h-16 w-16"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          </div>
          <h3
            id="chart-heading"
            className="text-xl font-medium text-gray-900 mb-2"
          >
            No chart selected
          </h3>
          <p className="text-gray-500 max-w-md">
            Start a conversation with the AI assistant to generate charts and
            visualizations.
          </p>
        </div>
      </div>
    );
  }

  const renderTable = () => {
    if (!selectedChart) return null;

    const { data } = selectedChart;
    const { labels, datasets } = data;

    return (
      <div className="overflow-x-auto" role="region" aria-label="Data table">
        <table
          className="min-w-full bg-white border border-gray-200 rounded-lg shadow-sm"
          aria-label={`${selectedChart.title} data table`}
        >
          <caption className="sr-only">
            {selectedChart.title} - {selectedChart.description}
          </caption>
          <thead className="bg-gray-50">
            <tr>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200"
              >
                Category
              </th>
              {datasets.map((dataset: any, index: number) => (
                <th
                  key={index}
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200"
                >
                  {dataset.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {labels.map((label: string, rowIndex: number) => (
              <tr
                key={rowIndex}
                className={rowIndex % 2 === 0 ? "bg-white" : "bg-gray-50"}
              >
                <th
                  scope="row"
                  className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 border-r border-gray-200"
                >
                  {label}
                </th>
                {datasets.map((dataset: any, colIndex: number) => (
                  <td
                    key={colIndex}
                    className="px-6 py-4 whitespace-nowrap text-sm text-gray-900"
                  >
                    {dataset.data[rowIndex]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderChart = () => {
    // Handle table rendering separately
    if (selectedChart?.type === "table") {
      return renderTable();
    }

    if (moduleLoading || !PlotComponent) {
      return (
        <div
          className="flex items-center justify-center h-full"
          role="status"
          aria-live="polite"
        >
          <div
            className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"
            aria-hidden="true"
          ></div>
          <span className="ml-2 text-gray-600">Loading chart...</span>
        </div>
      );
    }

    return (
      <div
        role="img"
        aria-label={`${selectedChart.title} - ${selectedChart.description}`}
      >
        <PlotComponent
          data={plotData as PlotParams["data"]}
          layout={plotLayout as PlotParams["layout"]}
          config={plotConfig as PlotParams["config"]}
          style={{ width: "100%", height: "100%" }}
          useResizeHandler={true}
        />
      </div>
    );
  };

  return (
    <div
      className={`card h-full flex flex-col`}
      role="region"
      aria-labelledby="chart-title"
    >
      {/* Header with title and action buttons */}
      <div className="flex items-start justify-between mb-4 flex-wrap gap-4">
        <div className="flex-1 min-w-0">
          <h2
            id="chart-title"
            className="text-xl font-semibold text-gray-900 truncate"
          >
            {selectedChart.title}
          </h2>
          <p className="text-gray-500 mt-1 text-sm">
            {selectedChart.description}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Chart Type Selector */}
          <div
            className="flex items-center bg-gray-100 rounded-lg p-1"
            role="group"
            aria-label="Chart type selector"
          >
            {chartTypes.map((chartType) => (
              <button
                key={chartType.type}
                onClick={() => onChangeChartType?.(chartType.type)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                  selectedChart.type === chartType.type
                    ? "bg-white text-indigo-600 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
                title={chartType.label}
                aria-pressed={selectedChart.type === chartType.type}
                aria-label={`Switch to ${chartType.label}`}
              >
                <span aria-hidden="true">{chartType.icon}</span>
                <span className="sr-only">{chartType.label}</span>
              </button>
            ))}
          </div>

          {/* Action Buttons */}
          <div
            className="flex items-center gap-1"
            role="group"
            aria-label="Chart actions"
          >
            <button
              onClick={handleDownloadChart}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              title="Download Chart"
              aria-label="Download chart as image"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </button>

            {onDeleteChart && (
              <button
                onClick={onDeleteChart}
                className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete Chart"
                aria-label="Delete chart"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>

      <div
        className="flex-1 bg-white rounded-lg p-4 min-h-0"
        role="region"
        aria-label="Chart content"
      >
        {renderChart()}
      </div>

      <div className="mt-4 text-center">
        <p
          className="text-sm text-gray-400"
          aria-label="Chart generation timestamp"
        >
          Generated on {selectedChart.generatedAt.toLocaleString()}
        </p>
      </div>
    </div>
  );
};

export default ChartVisualization;
