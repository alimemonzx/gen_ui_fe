export interface ChartData {
  id: string;
  type: "bar" | "line" | "pie" | "scatter" | "table";
  title: string;
  description: string;
  data: any;
  generatedAt: Date;
}

export interface ChartPromptProps {
  prompt: string;
  setPrompt: (prompt: string) => void;
  isGenerating: boolean;
  onGenerateChart: () => void;
}

export interface ChartListProps {
  charts: ChartData[];
  selectedChart: ChartData | null;
  onSelectChart: (chart: ChartData) => void;
}

export interface ChartVisualizationProps {
  selectedChart: ChartData | null;
  onRegenerateChart?: () => void;
  onChangeChartType?: (newType: ChartData["type"]) => void;
  onDeleteChart?: () => void;
}

export interface StreamingMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
}

export interface StreamingChatProps {
  onGenerateChart: (prompt: string) => void;
  isGenerating: boolean;
}

export interface SSEMessage {
  type: "session_start" | "content" | "end";
  content?: string;
  session_id?: string;
}

export interface ChatRequest {
  message: string;
  session_id: string;
  role: "plant_manager" | "operation_manager";
}
