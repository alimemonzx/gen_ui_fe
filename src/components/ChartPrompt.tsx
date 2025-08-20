import { ChartPromptProps } from "../types";

const ChartPrompt = ({
  prompt,
  setPrompt,
  isGenerating,
  onGenerateChart,
}: ChartPromptProps) => {
  return (
    <div className="card">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">
        Generate Chart
      </h2>
      <div className="space-y-4">
        <div>
          <label
            htmlFor="prompt"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Describe your chart
          </label>
          <textarea
            id="prompt"
            rows={4}
            className="input-field"
            placeholder="e.g., Show me a bar chart of monthly sales data for Q1 2024..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={isGenerating}
          />
        </div>
        <button
          onClick={onGenerateChart}
          disabled={isGenerating || !prompt.trim()}
          className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isGenerating ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Generating...
            </div>
          ) : (
            "Generate Chart"
          )}
        </button>
      </div>
    </div>
  );
};

export default ChartPrompt;
