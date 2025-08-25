import { useState, useCallback } from "react";
import Header from "./components/Header";
import ChatInterface from "./components/ChatInterface";
import ChartVisualization from "./components/ChartVisualization";
import { ChartData } from "./types";

function App() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedChart, setSelectedChart] = useState<ChartData | null>(null);
  const [chartHistory, setChartHistory] = useState<ChartData[]>([]);

  const handleChartCreated = useCallback((chartData: ChartData) => {
    // This handles charts created from server responses in the chat
    setChartHistory((prev) => {
      // Check if chart with same ID already exists to prevent duplicates
      const existingChart = prev.find((chart) => chart.id === chartData.id);
      if (existingChart) {
        // If chart already exists, just select it without adding duplicate
        setSelectedChart(existingChart);
        return prev;
      }

      // Add new chart and select it
      setSelectedChart(chartData);
      return [chartData, ...prev];
    });
  }, []);

  const handleChangeChartType = (newType: ChartData["type"]) => {
    if (selectedChart) {
      const updatedChart: ChartData = {
        ...selectedChart,
        type: newType,
        generatedAt: new Date(),
      };
      setSelectedChart(updatedChart);
      setChartHistory((prev) => [
        updatedChart,
        ...prev.filter((chart) => chart.id !== selectedChart.id),
      ]);
    }
  };

  const handleDeleteChart = () => {
    if (selectedChart) {
      setSelectedChart(null);
      setChartHistory((prev) =>
        prev.filter((chart) => chart.id !== selectedChart.id)
      );
    }
  };

  return (
    <div
      className="h-screen bg-gradient-to-br from-indigo-50 to-purple-50 flex flex-col overflow-hidden"
      role="main"
    >
      <Header />

      <div className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-8 min-h-0">
        <div className="h-full grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Side - Chat Interface */}
          <section
            className="card flex flex-col h-full overflow-hidden"
            aria-labelledby="chat-heading"
          >
            <div className="flex items-center justify-between mb-4 flex-shrink-0">
              <div>
                <h2
                  id="chat-heading"
                  className="text-xl font-semibold text-gray-900"
                >
                  Chat with AI Assistant
                </h2>
                {chartHistory.length > 0 && (
                  <p className="text-sm text-gray-500 mt-1" aria-live="polite">
                    {chartHistory.length} chart
                    {chartHistory.length !== 1 ? "s" : ""} generated
                  </p>
                )}
              </div>
              <div className="flex items-center space-x-2">
                <div
                  className="w-2 h-2 bg-green-500 rounded-full"
                  aria-hidden="true"
                ></div>
                <span className="text-sm text-gray-500">Online</span>
              </div>
            </div>
            <div className="flex-1 min-h-0 overflow-hidden">
              <ChatInterface
                isGenerating={isGenerating}
                onChartCreated={handleChartCreated}
              />
            </div>
          </section>

          {/* Right Side - Chart Visualization */}
          <section
            className="h-full overflow-hidden"
            aria-labelledby="chart-heading"
          >
            <ChartVisualization
              selectedChart={selectedChart}
              onChangeChartType={handleChangeChartType}
              onDeleteChart={handleDeleteChart}
            />
          </section>
        </div>
      </div>
    </div>
  );
}

export default App;
