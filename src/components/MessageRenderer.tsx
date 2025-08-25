import React, { useEffect, useMemo, useRef, useCallback } from "react";
import ReactMarkdown from "react-markdown";
// @ts-ignore
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
// @ts-ignore
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import {
  processMessageForCharts,
  extractChartData,
  detectChartCreation,
} from "../utils/chartParser";
import { ChartData } from "../types";

interface MessageRendererProps {
  content: string;
  className?: string;
  isUserMessage?: boolean;
  onChartCreated?: (chartData: ChartData) => void;
}

const MessageRenderer: React.FC<MessageRendererProps> = React.memo(
  ({ content, className = "", isUserMessage = false, onChartCreated }) => {
    const textColor = isUserMessage ? "text-white" : "text-gray-900";
    const strongColor = isUserMessage ? "text-white" : "text-gray-900";

    // Track if we've already processed this chart to prevent duplicates
    const processedChartIdRef = useRef<string | null>(null);

    // Memoize the chart detection to avoid expensive processing
    const hasChartCreation = useMemo(() => {
      return detectChartCreation(content);
    }, [content]);

    // Process message for charts but keep original content for display
    const { chartData } = useMemo(() => {
      // Only process if we detect chart creation
      if (!hasChartCreation) {
        return { chartData: null };
      }
      return processMessageForCharts(content);
    }, [content, hasChartCreation]);

    // Create display content that shows JSON but with chart notification
    const displayContent = useMemo(() => {
      if (!hasChartCreation) {
        return content;
      }

      // Extract the raw chart data to get the JSON
      const serverChartData = extractChartData(content);
      if (!serverChartData) {
        return content; // Fallback to original content if extraction fails
      }

      // Find the tool call marker and replace the processing message with the JSON
      const toolCallStart = content.indexOf("[Calling tool create_chart]");
      if (toolCallStart === -1) {
        return content;
      }

      const beforeToolCall = content.substring(0, toolCallStart).trim();
      const afterToolCallMarker = content.substring(
        toolCallStart + "[Calling tool create_chart]".length
      );

      // Check if we already have a code block with JSON
      if (
        afterToolCallMarker.includes("```json") ||
        afterToolCallMarker.includes("```")
      ) {
        return content; // Already formatted, keep as is
      }

      // Create formatted JSON display
      const formattedJSON = JSON.stringify(serverChartData, null, 2);
      const newContent =
        beforeToolCall +
        (beforeToolCall ? "\n\n" : "") +
        "**Chart Data Generated:**\n\n```json\n" +
        formattedJSON +
        "\n```";

      return newContent;
    }, [content, hasChartCreation]);

    // Memoize the chart creation callback to prevent unnecessary re-renders
    const handleChartCreated = useCallback(
      (chartData: ChartData) => {
        if (onChartCreated) {
          onChartCreated(chartData);
        }
      },
      [onChartCreated]
    );

    // Trigger chart creation if chart data is found (only once per chart)
    useEffect(() => {
      if (chartData && chartData.id !== processedChartIdRef.current) {
        processedChartIdRef.current = chartData.id;
        handleChartCreated(chartData);
      }
    }, [chartData, handleChartCreated]);

    // Memoize the ReactMarkdown components to prevent re-creation on every render
    const markdownComponents = useMemo(
      () => ({
        // Customize paragraph styling
        p: ({ children, ...props }: any) => (
          <p
            className={`mb-3 last:mb-0 leading-relaxed ${textColor}`}
            {...props}
          >
            {children}
          </p>
        ),
        // Customize strong/bold text
        strong: ({ children, ...props }: any) => (
          <strong className={`font-semibold ${strongColor}`} {...props}>
            {children}
          </strong>
        ),
        // Customize ordered lists
        ol: ({ children, ...props }: any) => (
          <ol
            className={`list-decimal list-outside mb-3 space-y-1 ml-6 ${textColor}`}
            {...props}
          >
            {children}
          </ol>
        ),
        // Customize unordered lists
        ul: ({ children, ...props }: any) => (
          <ul
            className={`list-disc list-outside mb-3 space-y-1 ml-6 ${textColor}`}
            {...props}
          >
            {children}
          </ul>
        ),
        // Customize list items
        li: ({ children, ...props }: any) => (
          <li className={`mb-1 leading-relaxed ${textColor}`} {...props}>
            {children}
          </li>
        ),
        // Customize headings
        h1: ({ children, ...props }: any) => (
          <h1 className={`text-xl font-bold mb-3 ${textColor}`} {...props}>
            {children}
          </h1>
        ),
        h2: ({ children, ...props }: any) => (
          <h2 className={`text-lg font-semibold mb-2 ${textColor}`} {...props}>
            {children}
          </h2>
        ),
        h3: ({ children, ...props }: any) => (
          <h3
            className={`text-base font-semibold mb-2 ${textColor}`}
            {...props}
          >
            {children}
          </h3>
        ),
        // Customize code blocks
        code: ({ children, className, ...props }: any) => {
          const match = /language-(\w+)/.exec(className || "");
          const language = match ? match[1] : "";
          const isInline = !className;

          if (isInline) {
            // Inline code with dark theme
            const inlineCodeBg = isUserMessage
              ? "bg-gray-800 bg-opacity-70"
              : "bg-gray-800";
            return (
              <code
                className={`${inlineCodeBg} text-green-300 px-2 py-1 rounded text-sm font-mono`}
                {...props}
              >
                {children}
              </code>
            );
          }

          // Block code with syntax highlighting
          return (
            <div className="my-4">
              {/* @ts-ignore */}
              <SyntaxHighlighter
                language={language || "javascript"}
                style={oneDark}
                customStyle={{
                  padding: "1rem",
                  borderRadius: "0.5rem",
                  fontSize: "0.875rem",
                  backgroundColor: isUserMessage
                    ? "rgba(40, 44, 52, 0.9)"
                    : "#282c34",
                  border: "1px solid #374151",
                  margin: "0",
                }}
                PreTag="div"
              >
                {String(children).replace(/\n$/, "")}
              </SyntaxHighlighter>
            </div>
          );
        },
        // Customize blockquotes
        blockquote: ({ children, ...props }: any) => {
          const borderColor = isUserMessage
            ? "border-white border-opacity-40"
            : "border-indigo-200";
          const quoteTextColor = isUserMessage
            ? "text-white text-opacity-90"
            : "text-gray-700";
          return (
            <blockquote
              className={`border-l-4 ${borderColor} pl-4 italic ${quoteTextColor} mb-3`}
              {...props}
            >
              {children}
            </blockquote>
          );
        },
        // Customize links
        a: ({ children, href, ...props }: any) => {
          const linkColor = isUserMessage
            ? "text-blue-200 hover:text-blue-100"
            : "text-indigo-600 hover:text-indigo-800";
          return (
            <a
              href={href}
              className={`${linkColor} underline`}
              target="_blank"
              rel="noopener noreferrer"
              {...props}
            >
              {children}
            </a>
          );
        },
      }),
      [textColor, strongColor, isUserMessage]
    );

    return (
      <div className={`prose prose-sm max-w-none ${className}`}>
        <ReactMarkdown components={markdownComponents}>
          {displayContent}
        </ReactMarkdown>

        {/* Show chart creation notification if chart was detected */}
        {chartData && (
          <div
            className="mt-3 p-3 bg-indigo-50 border border-indigo-200 rounded-lg"
            role="status"
            aria-live="polite"
          >
            <div className="flex items-center gap-2">
              <div
                className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"
                aria-hidden="true"
              ></div>
              <span className="text-sm text-indigo-700 font-medium">
                Chart created: {chartData.title}
              </span>
            </div>
            <p className="text-xs text-indigo-600 mt-1">
              {chartData.description}
            </p>
          </div>
        )}
      </div>
    );
  }
);

MessageRenderer.displayName = "MessageRenderer";

export default MessageRenderer;
