import { parseChartData, extractChartDataFromContent } from "../chartParser";
import { ChartData } from "../../types";

describe("chartParser", () => {
  describe("parseChartData", () => {
    it("parses valid chart data JSON", () => {
      const validChartData: ChartData = {
        id: "chart-1",
        type: "bar",
        title: "Test Chart",
        description: "A test chart",
        data: { x: [1, 2, 3], y: [4, 5, 6] },
        generatedAt: new Date(),
      };

      const jsonString = JSON.stringify(validChartData);
      const result = parseChartData(jsonString);

      expect(result).toEqual({
        ...validChartData,
        generatedAt: new Date(validChartData.generatedAt.toISOString()),
      });
    });

    it("returns null for invalid JSON", () => {
      const invalidJson = "invalid json string";
      const result = parseChartData(invalidJson);

      expect(result).toBeNull();
    });

    it("returns null for empty string", () => {
      const result = parseChartData("");

      expect(result).toBeNull();
    });

    it("returns null for null input", () => {
      const result = parseChartData(null as any);

      expect(result).toBeNull();
    });

    it("returns null for undefined input", () => {
      const result = parseChartData(undefined as any);

      expect(result).toBeNull();
    });

    it("handles chart data with missing optional fields", () => {
      const minimalChartData = {
        id: "chart-1",
        type: "line",
        title: "Minimal Chart",
        data: { x: [1], y: [1] },
        generatedAt: new Date(),
      };

      const jsonString = JSON.stringify(minimalChartData);
      const result = parseChartData(jsonString);

      expect(result).toEqual({
        ...minimalChartData,
        generatedAt: new Date(minimalChartData.generatedAt.toISOString()),
      });
    });

    it("validates required fields", () => {
      const invalidChartData = {
        id: "chart-1",
        // Missing type, title, data, generatedAt
      };

      const jsonString = JSON.stringify(invalidChartData);
      const result = parseChartData(jsonString);

      expect(result).toBeNull();
    });
  });

  describe("extractChartDataFromContent", () => {
    it("extracts chart data from content with chart code block", () => {
      const chartData: ChartData = {
        id: "chart-1",
        type: "bar",
        title: "Test Chart",
        description: "A test chart",
        data: { x: [1, 2, 3], y: [4, 5, 6] },
        generatedAt: new Date(),
      };

      const content = `Here's your chart:

\`\`\`chart
${JSON.stringify(chartData)}
\`\`\`

The chart shows the data clearly.`;

      const result = extractChartDataFromContent(content);

      expect(result).toEqual({
        ...chartData,
        generatedAt: new Date(chartData.generatedAt.toISOString()),
      });
    });

    it("returns null when no chart code block is found", () => {
      const content = "This is just regular text with no chart data.";
      const result = extractChartDataFromContent(content);

      expect(result).toBeNull();
    });

    it("returns null when chart code block is empty", () => {
      const content = "```chart\n\n```";
      const result = extractChartDataFromContent(content);

      expect(result).toBeNull();
    });

    it("returns null when chart code block contains invalid JSON", () => {
      const content = "```chart\ninvalid json\n```";
      const result = extractChartDataFromContent(content);

      expect(result).toBeNull();
    });

    it("extracts first chart data when multiple chart blocks exist", () => {
      const chartData1: ChartData = {
        id: "chart-1",
        type: "bar",
        title: "First Chart",
        description: "First chart",
        data: { x: [1, 2], y: [3, 4] },
        generatedAt: new Date(),
      };

      const chartData2: ChartData = {
        id: "chart-2",
        type: "line",
        title: "Second Chart",
        description: "Second chart",
        data: { x: [5, 6], y: [7, 8] },
        generatedAt: new Date(),
      };

      const content = `First chart:
\`\`\`chart
${JSON.stringify(chartData1)}
\`\`\`

Second chart:
\`\`\`chart
${JSON.stringify(chartData2)}
\`\`\``;

      const result = extractChartDataFromContent(content);

      expect(result).toEqual({
        ...chartData1,
        generatedAt: new Date(chartData1.generatedAt.toISOString()),
      });
    });

    it("handles chart code blocks with different formatting", () => {
      const chartData: ChartData = {
        id: "chart-1",
        type: "pie",
        title: "Pie Chart",
        description: "A pie chart",
        data: { labels: ["A", "B", "C"], values: [1, 2, 3] },
        generatedAt: new Date(),
      };

      const content = `Chart data:
\`\`\`chart
${JSON.stringify(chartData, null, 2)}
\`\`\``;

      const result = extractChartDataFromContent(content);

      expect(result).toEqual({
        ...chartData,
        generatedAt: new Date(chartData.generatedAt.toISOString()),
      });
    });

    it("handles content with mixed code blocks", () => {
      const chartData: ChartData = {
        id: "chart-1",
        type: "scatter",
        title: "Scatter Plot",
        description: "A scatter plot",
        data: { x: [1, 2, 3], y: [4, 5, 6] },
        generatedAt: new Date(),
      };

      const content = `Here's some code:
\`\`\`javascript
const data = [1, 2, 3];
\`\`\`

And here's the chart:
\`\`\`chart
${JSON.stringify(chartData)}
\`\`\`

And more code:
\`\`\`python
print("Hello")
\`\`\``;

      const result = extractChartDataFromContent(content);

      expect(result).toEqual({
        ...chartData,
        generatedAt: new Date(chartData.generatedAt.toISOString()),
      });
    });

    it("handles chart code blocks with extra whitespace", () => {
      const chartData: ChartData = {
        id: "chart-1",
        type: "table",
        title: "Data Table",
        description: "A data table",
        data: {
          headers: ["A", "B"],
          rows: [
            [1, 2],
            [3, 4],
          ],
        },
        generatedAt: new Date(),
      };

      const content = `\`\`\`chart
  ${JSON.stringify(chartData)}
\`\`\``;

      const result = extractChartDataFromContent(content);

      expect(result).toEqual({
        ...chartData,
        generatedAt: new Date(chartData.generatedAt.toISOString()),
      });
    });
  });

  describe("Edge Cases", () => {
    it("handles very large chart data", () => {
      const largeData = {
        x: Array.from({ length: 1000 }, (_, i) => i),
        y: Array.from({ length: 1000 }, (_, i) => i * 2),
      };

      const chartData: ChartData = {
        id: "large-chart",
        type: "line",
        title: "Large Dataset",
        description: "A chart with large dataset",
        data: largeData,
        generatedAt: new Date(),
      };

      const jsonString = JSON.stringify(chartData);
      const result = parseChartData(jsonString);

      expect(result).toEqual({
        ...chartData,
        generatedAt: new Date(chartData.generatedAt.toISOString()),
      });
    });

    it("handles special characters in chart data", () => {
      const chartData: ChartData = {
        id: "special-chart",
        type: "bar",
        title: "Chart with special chars: !@#$%^&*()",
        description: "Description with unicode: 🚀 📊",
        data: { x: [1, 2, 3], y: [4, 5, 6] },
        generatedAt: new Date(),
      };

      const jsonString = JSON.stringify(chartData);
      const result = parseChartData(jsonString);

      expect(result).toEqual({
        ...chartData,
        generatedAt: new Date(chartData.generatedAt.toISOString()),
      });
    });

    it("handles nested data structures", () => {
      const chartData: ChartData = {
        id: "nested-chart",
        type: "bar",
        title: "Nested Data Chart",
        description: "Chart with nested data",
        data: {
          datasets: [
            {
              label: "Dataset 1",
              data: [1, 2, 3],
              backgroundColor: "rgba(255, 99, 132, 0.5)",
            },
            {
              label: "Dataset 2",
              data: [4, 5, 6],
              backgroundColor: "rgba(54, 162, 235, 0.5)",
            },
          ],
          labels: ["A", "B", "C"],
        },
        generatedAt: new Date(),
      };

      const jsonString = JSON.stringify(chartData);
      const result = parseChartData(jsonString);

      expect(result).toEqual({
        ...chartData,
        generatedAt: new Date(chartData.generatedAt.toISOString()),
      });
    });
  });
});
