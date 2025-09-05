import { ChartData } from "../types";

export interface ServerChartData {
  title: string;
  description: string;
  type: string;
  data: {
    labels: string[];
    datasets: Array<{
      label: string;
      data: number[];
    }>;
  };
}

/**
 * Assembles content chunks from SSE stream
 */
export function assembleStreamContent(
  chunks: Array<{ content: string; type: string }>
): string {
  return chunks
    .filter((chunk) => chunk.type === "content")
    .map((chunk) => chunk.content)
    .join("");
}

/**
 * Detects if a message contains a chart creation tool call or standalone chart JSON
 */
export function detectChartCreation(content: string): boolean {
  if (!content || content.length === 0) return false;

  // Check for tool call marker
  if (content.includes("[Calling tool create_chart]")) {
    return true;
  }

  // Check for JSON in ```json code blocks
  const jsonCodeBlockRegex = /```json\s*\n([\s\S]*?)\n```/;
  const match = content.match(jsonCodeBlockRegex);
  if (match) {
    try {
      const jsonCandidate = match[1].trim();
      const parsed = JSON.parse(jsonCandidate);
      if (
        parsed &&
        typeof parsed === "object" &&
        parsed.title &&
        parsed.type &&
        parsed.data
      ) {
        return true;
      }
    } catch (e) {
      // Not valid JSON in code block
    }
  }

  // Check for standalone chart JSON (existing logic)
  try {
    const trimmed = content.trim();
    if (
      (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
      (trimmed.startsWith("[") && trimmed.endsWith("]"))
    ) {
      const parsed = JSON.parse(trimmed);
      if (
        parsed &&
        typeof parsed === "object" &&
        parsed.title &&
        parsed.type &&
        parsed.data
      ) {
        return true;
      }
    }
  } catch (e) {
    // Not valid JSON, continue with other checks
  }

  return false;
}

/**
 * Checks if a JSON string is complete (has matching braces/brackets)
 */
function isCompleteJSON(jsonStr: string): boolean {
  let braceCount = 0;
  let bracketCount = 0;
  let inString = false;
  let escaped = false;

  for (let i = 0; i < jsonStr.length; i++) {
    const char = jsonStr[i];

    if (escaped) {
      escaped = false;
      continue;
    }

    if (char === "\\") {
      escaped = true;
      continue;
    }

    if (char === '"' && !escaped) {
      inString = !inString;
      continue;
    }

    if (!inString) {
      if (char === "{") braceCount++;
      else if (char === "}") braceCount--;
      else if (char === "[") bracketCount++;
      else if (char === "]") bracketCount--;
    }
  }

  return braceCount === 0 && bracketCount === 0 && !inString;
}

/**
 * Enhanced JSON extraction that handles streaming content with explanatory text
 */
function extractJSONFromStreamingText(text: string): string | null {
  // Strategy 1: Look for JSON within ```json blocks first
  const jsonBlockRegex = /```json\s*\n([\s\S]*?)\n```/;
  const jsonBlockMatch = text.match(jsonBlockRegex);

  if (jsonBlockMatch) {
    const candidate = jsonBlockMatch[1].trim();
    if (isCompleteJSON(candidate)) {
      console.log("Found JSON in code block");
      return candidate;
    }
  }

  // Strategy 2: Look for JSON within any ``` blocks
  const codeBlockRegex = /```[^\n]*\n([\s\S]*?)\n```/;
  const codeBlockMatch = text.match(codeBlockRegex);

  if (codeBlockMatch) {
    const candidate = codeBlockMatch[1].trim();
    // Check if it looks like JSON and is complete
    if (
      (candidate.startsWith("{") || candidate.startsWith("[")) &&
      isCompleteJSON(candidate)
    ) {
      console.log("Found JSON in generic code block");
      return candidate;
    }
  }

  // Strategy 3: Manual brace matching - most reliable for pure JSON
  let braceCount = 0;
  let startIdx = -1;
  let inString = false;
  let escaped = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (escaped) {
      escaped = false;
      continue;
    }

    if (char === "\\") {
      escaped = true;
      continue;
    }

    if (char === '"' && !escaped) {
      inString = !inString;
      continue;
    }

    if (!inString) {
      if (char === "{") {
        if (startIdx === -1) startIdx = i;
        braceCount++;
      } else if (char === "}") {
        braceCount--;
        if (braceCount === 0 && startIdx !== -1) {
          const candidate = text.substring(startIdx, i + 1);
          if (isCompleteJSON(candidate)) {
            // Validate it looks like chart data
            try {
              const parsed = JSON.parse(candidate);
              if (
                parsed &&
                typeof parsed === "object" &&
                (parsed.title || parsed.type || parsed.data)
              ) {
                console.log("Found JSON using brace matching");
                return candidate;
              }
            } catch (e) {
              // Continue searching
            }
          }
          // Reset for potential multiple JSON objects
          startIdx = -1;
        }
      }
    }
  }

  // Strategy 4: Simple approach - if text starts with { or [, try the whole thing
  const trimmed = text.trim();
  if (
    (trimmed.startsWith("{") || trimmed.startsWith("[")) &&
    isCompleteJSON(trimmed)
  ) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed === "object") {
        console.log("Found JSON using simple whole-text approach");
        return trimmed;
      }
    } catch (e) {
      // Fall through to regex approaches
    }
  }

  // Strategy 5: Regex-based extraction as fallback
  const jsonPatterns = [
    // Match complete JSON objects - simpler pattern
    /(\{[\s\S]*\})/g,
    // Match JSON arrays
    /(\[[\s\S]*\])/g,
  ];

  for (const pattern of jsonPatterns) {
    const matches = [...text.matchAll(pattern)];
    // Sort by length (longest first, more likely to be complete)
    const sortedMatches = matches.sort((a, b) => b[0].length - a[0].length);

    for (const match of sortedMatches) {
      const candidate = match[0];
      if (isCompleteJSON(candidate)) {
        // Additional validation: check if it looks like chart data
        try {
          const parsed = JSON.parse(candidate);
          if (
            parsed &&
            typeof parsed === "object" &&
            (parsed.title || parsed.type || parsed.data)
          ) {
            console.log("Found standalone JSON object via regex");
            return candidate;
          }
        } catch (e) {
          // Continue to next match
        }
      }
    }
  }

  return null;
}

/**
 * Attempts to fix common JSON formatting issues from streaming
 */
function fixStreamingJSONIssues(jsonStr: string): string {
  let fixed = jsonStr;

  // Remove any trailing incomplete elements (common in streaming)
  fixed = fixed.replace(/,\s*$/, ""); // Remove trailing comma

  // Fix any incomplete closing structures
  let braceCount = 0;
  let bracketCount = 0;
  let inString = false;
  let escaped = false;

  for (let i = 0; i < fixed.length; i++) {
    const char = fixed[i];

    if (escaped) {
      escaped = false;
      continue;
    }

    if (char === "\\") {
      escaped = true;
      continue;
    }

    if (char === '"' && !escaped) {
      inString = !inString;
      continue;
    }

    if (!inString) {
      if (char === "{") braceCount++;
      else if (char === "}") braceCount--;
      else if (char === "[") bracketCount++;
      else if (char === "]") bracketCount--;
    }
  }

  // Add missing closing braces/brackets
  while (braceCount > 0) {
    fixed += "}";
    braceCount--;
  }
  while (bracketCount > 0) {
    fixed += "]";
    bracketCount--;
  }

  // Clean up whitespace and formatting
  fixed = fixed
    .replace(/\n\s*/g, " ") // Replace newlines with spaces
    .replace(/\s+/g, " ") // Collapse multiple spaces
    .trim();

  return fixed;
}

/**
 * Enhanced chart data extraction for streaming responses and standalone JSON
 */
export function extractChartData(content: string): ServerChartData | null {
  try {
    // Check if this is standalone JSON first
    const trimmed = content.trim();
    if (
      (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
      (trimmed.startsWith("[") && trimmed.endsWith("]"))
    ) {
      try {
        const parsed = JSON.parse(trimmed);
        if (
          parsed &&
          typeof parsed === "object" &&
          parsed.title &&
          parsed.type &&
          parsed.data
        ) {
          console.log("Found standalone chart JSON");
          return parsed as ServerChartData;
        }
      } catch (e) {
        // Not valid standalone JSON, continue with other methods
      }
    }

    // Check for JSON in code blocks
    const jsonBlockRegex = /```json\s*\n([\s\S]*?)\n```/;
    const match = content.match(jsonBlockRegex);
    if (match) {
      try {
        const jsonCandidate = match[1].trim();
        const parsed = JSON.parse(jsonCandidate);
        if (
          parsed &&
          typeof parsed === "object" &&
          parsed.title &&
          parsed.type &&
          parsed.data
        ) {
          console.log("Found chart JSON in code block");
          return parsed as ServerChartData;
        }
      } catch (e) {
        console.log("Failed to parse JSON from code block:", e);
      }
    }

    // Find the start of the tool call
    const toolCallStart = content.indexOf("[Calling tool create_chart]");
    if (toolCallStart === -1) return null;

    // Extract everything after the tool call marker
    const afterToolCall = content
      .substring(toolCallStart + "[Calling tool create_chart]".length)
      .trim();

    if (!afterToolCall) {
      console.log("No content after tool call marker");
      return null;
    }

    // Extract JSON from the streaming text
    const extractedJSON = extractJSONFromStreamingText(afterToolCall);
    if (!extractedJSON) {
      console.log("No JSON found in streaming content");
      return null;
    }

    // Check if JSON is complete
    if (!isCompleteJSON(extractedJSON)) {
      console.log("JSON appears incomplete, waiting for more content...");
      return null;
    }

    // Try multiple parsing strategies
    const parsingStrategies = [
      // Strategy 1: Parse as-is
      () => JSON.parse(extractedJSON),

      // Strategy 2: Fix common streaming issues
      () => JSON.parse(fixStreamingJSONIssues(extractedJSON)),

      // Strategy 3: More aggressive cleaning
      () => {
        let aggressive = extractedJSON
          .replace(/[\r\n\t]/g, " ")
          .replace(/\s+/g, " ")
          .replace(/,(\s*[}\]])/g, "$1") // Remove trailing commas
          .trim();
        return JSON.parse(aggressive);
      },

      // Strategy 4: Handle single quotes (less likely in streaming but possible)
      () => {
        let withQuotes = extractedJSON.replace(/'/g, '"');
        return JSON.parse(withQuotes);
      },
    ];

    for (let i = 0; i < parsingStrategies.length; i++) {
      try {
        const chartData = parsingStrategies[i]();

        // Validate the structure
        if (
          chartData &&
          typeof chartData === "object" &&
          chartData.title &&
          chartData.type &&
          chartData.data
        ) {
          console.log(`Successfully parsed chart data using strategy ${i + 1}`);
          return chartData as ServerChartData;
        } else {
          console.log(`Strategy ${i + 1} parsed JSON but structure is invalid`);
        }
      } catch (error) {
        console.log(
          `Parsing strategy ${i + 1} failed:`,
          (error as Error).message
        );
      }
    }

    // Log the failed content for debugging
    console.warn(
      "All parsing strategies failed. First 200 chars:",
      extractedJSON.substring(0, 200)
    );
    return null;
  } catch (error) {
    console.error("Error extracting chart data:", error);
    return null;
  }
}

/**
 * Parses chart data from JSON string
 */
export function parseChartData(jsonString: string): ChartData | null {
  try {
    if (!jsonString || typeof jsonString !== "string") {
      return null;
    }

    const parsed = JSON.parse(jsonString);

    // Validate required fields
    if (!parsed || typeof parsed !== "object") {
      return null;
    }

    if (
      !parsed.id ||
      !parsed.type ||
      !parsed.title ||
      !parsed.data ||
      !parsed.generatedAt
    ) {
      return null;
    }

    // Convert generatedAt to Date object if it's a string
    const chartData = {
      ...parsed,
      generatedAt:
        typeof parsed.generatedAt === "string"
          ? new Date(parsed.generatedAt)
          : parsed.generatedAt,
    };

    return chartData as ChartData;
  } catch (error) {
    return null;
  }
}

/**
 * Extracts chart data from content that contains chart code blocks
 */
export function extractChartDataFromContent(content: string): ChartData | null {
  if (!content || typeof content !== "string") {
    return null;
  }

  // Look for chart code blocks
  const chartBlockRegex = /```chart\s*\n([\s\S]*?)\n```/;
  const match = content.match(chartBlockRegex);

  if (!match) {
    return null;
  }

  const chartDataString = match[1].trim();
  if (!chartDataString) {
    return null;
  }

  return parseChartData(chartDataString);
}

/**
 * For streaming: Check if we have enough content to attempt extraction
 */
export function isStreamingComplete(content: string): boolean {
  if (!detectChartCreation(content)) return false;

  // For standalone JSON, it's always complete
  const trimmed = content.trim();
  if (
    (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
    (trimmed.startsWith("[") && trimmed.endsWith("]"))
  ) {
    try {
      const parsed = JSON.parse(trimmed);
      if (
        parsed &&
        typeof parsed === "object" &&
        parsed.title &&
        parsed.type &&
        parsed.data
      ) {
        return true;
      }
    } catch (e) {
      // Not valid JSON, continue with streaming checks
    }
  }

  // Check if we have a complete JSON code block
  const jsonCodeBlockRegex = /```json\s*\n([\s\S]*?)\n```/;
  const match = content.match(jsonCodeBlockRegex);
  if (match) {
    try {
      const jsonCandidate = match[1].trim();
      const parsed = JSON.parse(jsonCandidate);
      if (
        parsed &&
        typeof parsed === "object" &&
        parsed.title &&
        parsed.type &&
        parsed.data
      ) {
        return true;
      }
    } catch (e) {
      // JSON might be incomplete
    }
  }

  // Check for end markers that indicate streaming is complete
  const endMarkers = [
    "```\n", // End of code block with newline
    "```", // End of code block without newline
    "end", // SSE end event
    "This chart", // Start of explanation
    "The chart", // Alternative explanation start
  ];

  return endMarkers.some((marker) => content.includes(marker));
}

/**
 * Converts server chart data to our internal ChartData format
 */
export function convertToChartData(serverData: ServerChartData): ChartData {
  const mapChartType = (serverType: string): ChartData["type"] => {
    switch (serverType.toLowerCase()) {
      case "line":
        return "line";
      case "bar":
        return "bar";
      case "pie":
        return "pie";
      case "scatter":
        return "scatter";
      default:
        return "line";
    }
  };

  const stableId = `chart-${serverData.title
    .replace(/\s+/g, "-")
    .toLowerCase()}-${JSON.stringify(serverData.data).length}`;

  return {
    id: stableId,
    type: mapChartType(serverData.type),
    title: serverData.title,
    description: serverData.description,
    data: serverData.data,
    generatedAt: new Date(),
  };
}

/**
 * Enhanced text cleaning that preserves content before and after JSON
 */
export function removeChartToolCall(content: string): string {
  // Check if this is standalone JSON - if so, return empty string
  const trimmed = content.trim();
  if (
    (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
    (trimmed.startsWith("[") && trimmed.endsWith("]"))
  ) {
    try {
      const parsed = JSON.parse(trimmed);
      if (
        parsed &&
        typeof parsed === "object" &&
        parsed.title &&
        parsed.type &&
        parsed.data
      ) {
        return ""; // Standalone JSON should be removed entirely
      }
    } catch (e) {
      // Not valid JSON, continue with tool call removal
    }
  }

  // Check for and remove JSON code blocks
  const jsonCodeBlockRegex = /```json\s*\n([\s\S]*?)\n```/;
  const match = content.match(jsonCodeBlockRegex);
  if (match) {
    try {
      const jsonCandidate = match[1].trim();
      const parsed = JSON.parse(jsonCandidate);
      if (
        parsed &&
        typeof parsed === "object" &&
        parsed.title &&
        parsed.type &&
        parsed.data
      ) {
        // Remove the entire code block and return cleaned content
        return content.replace(jsonCodeBlockRegex, "").trim();
      }
    } catch (e) {
      // Not valid chart JSON, continue with other removal methods
    }
  }

  const toolCallStart = content.indexOf("[Calling tool create_chart]");
  if (toolCallStart === -1) return content;

  // Get text before tool call
  const beforeToolCall = content.substring(0, toolCallStart).trim();

  // Find and remove the JSON portion
  const afterToolCall = content.substring(
    toolCallStart + "[Calling tool create_chart]".length
  );
  const extractedJSON = extractJSONFromStreamingText(afterToolCall);

  if (extractedJSON) {
    // Find where the JSON ends in the original content
    const jsonStart = content.indexOf(extractedJSON);
    const jsonEnd = jsonStart + extractedJSON.length;

    // Get any text after the JSON
    let afterJSON = content.substring(jsonEnd).trim();

    // Remove common code block endings
    afterJSON = afterJSON.replace(/^```[\s\S]*?\n/, "").trim();

    // Combine text before tool call and after JSON
    const parts = [beforeToolCall, afterJSON].filter(Boolean);
    return parts.join(" ").trim();
  }

  // Fallback: just remove everything after tool call
  return beforeToolCall;
}

/**
 * Main processing function with enhanced streaming support
 */
export function processMessageForCharts(content: string): {
  cleanedContent: string;
  chartData: ChartData | null;
} {
  if (!detectChartCreation(content)) {
    return { cleanedContent: content, chartData: null };
  }

  // For streaming, check if we have enough content
  if (!isStreamingComplete(content)) {
    console.log("Streaming appears incomplete, waiting...");
    return { cleanedContent: content, chartData: null };
  }

  const serverChartData = extractChartData(content);
  const cleanedContent = removeChartToolCall(content);

  const chartData = serverChartData
    ? convertToChartData(serverChartData)
    : null;

  return { cleanedContent, chartData };
}
