import React, { useState, useRef, useEffect, useCallback } from "react";
import { StreamingMessage, SSEMessage, ChatRequest, ChartData } from "../types";
import MessageRenderer from "./MessageRenderer";

// Separate MessageList component to prevent re-renders when input changes
const MessageList = React.memo(
  ({
    messages,
    isGenerating,
    onChartCreated,
  }: {
    messages: StreamingMessage[];
    isGenerating: boolean;
    onChartCreated?: (chartData: ChartData) => void;
  }) => {
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom when new messages arrive
    useEffect(() => {
      messagesEndRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    }, [messages]);

    return (
      <div
        className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100"
        role="log"
        aria-label="Chat messages"
        aria-live="polite"
        aria-atomic="false"
      >
        {messages.map((message) => (
          <div
            key={message.id}
            role="article"
            aria-label={`${message.role} message`}
          >
            <div
              className={`flex ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`${
                  message.role === "user"
                    ? "max-w-xs lg:max-w-md"
                    : "max-w-sm lg:max-w-2xl"
                } px-4 py-2 rounded-lg ${
                  message.role === "user"
                    ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white"
                    : "bg-gray-100 text-gray-800"
                }`}
              >
                <MessageRenderer
                  content={message.content}
                  className="text-sm"
                  isUserMessage={message.role === "user"}
                  onChartCreated={onChartCreated}
                  key={message.id}
                />
                {message.isStreaming && (
                  <div
                    className="flex items-center space-x-1 mt-2"
                    role="status"
                    aria-live="polite"
                  >
                    <div
                      className="animate-pulse flex space-x-1"
                      aria-hidden="true"
                    >
                      <div className="h-1 w-1 bg-gray-500 rounded-full animate-bounce"></div>
                      <div
                        className="h-1 w-1 bg-gray-500 rounded-full animate-bounce"
                        style={{ animationDelay: "0.1s" }}
                      ></div>
                      <div
                        className="h-1 w-1 bg-gray-500 rounded-full animate-bounce"
                        style={{ animationDelay: "0.2s" }}
                      ></div>
                    </div>
                    <span className="text-xs text-gray-500 ml-2">
                      AI is thinking...
                    </span>
                  </div>
                )}
                <p
                  className="text-xs opacity-70 mt-1"
                  aria-label="Message timestamp"
                >
                  {message.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </div>
          </div>
        ))}
        {isGenerating && (
          <div className="flex justify-start" role="status" aria-live="polite">
            <div className="bg-gray-100 text-gray-800 max-w-xs lg:max-w-md px-4 py-2 rounded-lg">
              <div className="flex items-center space-x-2">
                <div
                  className="animate-spin rounded-full h-4 w-4 border-b-2 border-indigo-600"
                  aria-hidden="true"
                ></div>
                <span className="text-sm">Generating chart...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} aria-hidden="true" />
      </div>
    );
  }
);

MessageList.displayName = "MessageList";

// Separate ChatInput component to prevent re-renders of the entire chat
const ChatInput = React.memo(
  ({
    onSendMessage,
    isGenerating,
    selectedRole,
    onRoleChange,
  }: {
    onSendMessage: (message: string) => void;
    isGenerating: boolean;
    selectedRole: string;
    onRoleChange: (role: string) => void;
  }) => {
    const [inputMessage, setInputMessage] = useState("");

    const handleSendMessage = useCallback(() => {
      if (!inputMessage.trim() || isGenerating) return;
      onSendMessage(inputMessage);
      setInputMessage("");
    }, [inputMessage, isGenerating, onSendMessage]);

    const handleKeyPress = useCallback(
      (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          handleSendMessage();
        }
      },
      [handleSendMessage]
    );

    const handleInputChange = useCallback(
      (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setInputMessage(e.target.value);
      },
      []
    );

    return (
      <div className="border-t border-gray-200 p-4 bg-white flex-shrink-0">
        {/* Role Selection Buttons */}
        <div
          className="flex space-x-3 mb-4"
          role="group"
          aria-label="Role selection"
        >
          <button
            onClick={() => onRoleChange("Plant Manager")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              selectedRole === "Plant Manager"
                ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
            disabled={isGenerating}
            aria-pressed={selectedRole === "Plant Manager"}
            aria-label="Chat as Plant Manager"
          >
            Chat as Plant Manager
          </button>
          <button
            onClick={() => onRoleChange("Operations Manager")}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              selectedRole === "Operations Manager"
                ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
            disabled={isGenerating}
            aria-pressed={selectedRole === "Operations Manager"}
            aria-label="Chat as Operations Manager"
          >
            Chat as Operations Manager
          </button>
        </div>

        <div className="flex items-center space-x-3">
          <label htmlFor="chat-input" className="sr-only">
            Message input
          </label>
          <textarea
            id="chat-input"
            value={inputMessage}
            onChange={handleInputChange}
            onKeyPress={handleKeyPress}
            placeholder="Ask me anything about your data or charts... (e.g., 'What is the inverter 1 data in 15 april 2024?')"
            className="flex-1 border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
            disabled={isGenerating}
            rows={1}
            aria-label="Type your message here"
            aria-describedby={isGenerating ? "generating-status" : undefined}
          />
          <button
            onClick={handleSendMessage}
            disabled={isGenerating || !inputMessage.trim()}
            className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            aria-label="Send message"
          >
            Send
          </button>
        </div>
        {isGenerating && (
          <div id="generating-status" className="sr-only" aria-live="polite">
            AI is generating a response
          </div>
        )}
      </div>
    );
  }
);

ChatInput.displayName = "ChatInput";

interface ChatInterfaceProps {
  isGenerating: boolean;
  onChartCreated?: (chartData: ChartData) => void;
}

const ChatInterface = React.memo(
  ({ isGenerating, onChartCreated }: ChatInterfaceProps) => {
    const [messages, setMessages] = useState<StreamingMessage[]>([
      {
        id: "1",
        role: "assistant",
        content:
          "Hello! I'm your **AI assistant**. I am expert in analyzing solar data and answering questions.",
        timestamp: new Date(),
      },
    ]);
    const [selectedRole, setSelectedRole] = useState("Plant Manager");
    const [sessionId] = useState(() => `session-${Date.now()}`);
    const abortControllerRef = useRef<AbortController | null>(null);

    const handleSendMessage = useCallback(
      async (inputMessage: string) => {
        if (!inputMessage.trim() || isGenerating) return;

        const userMessage: StreamingMessage = {
          id: Date.now().toString(),
          role: "user",
          content: inputMessage,
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMessage]);
        const currentMessage = inputMessage;

        // Create assistant message for streaming
        const assistantMessageId = (Date.now() + 1).toString();
        const assistantMessage: StreamingMessage = {
          id: assistantMessageId,
          role: "assistant",
          content: "",
          timestamp: new Date(),
          isStreaming: true,
        };

        setMessages((prev) => [...prev, assistantMessage]);

        try {
          // Cancel any existing stream
          if (abortControllerRef.current) {
            abortControllerRef.current.abort();
          }

          // Create new abort controller for this request
          abortControllerRef.current = new AbortController();

          const requestPayload: ChatRequest = {
            message: currentMessage,
            session_id: sessionId,
            role:
              selectedRole === "Plant Manager"
                ? "plant_manager"
                : "operation_manager",
          };

          const response = await fetch(
            // "https://testing.odinn.dev/solmate/api/v1/chat/stream",
            "http://localhost:9000/solmate/api/v1/chat/stream",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify(requestPayload),
              signal: abortControllerRef.current.signal,
            }
          );

          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }

          const reader = response.body?.getReader();
          if (!reader) {
            throw new Error("No response body reader available");
          }

          const decoder = new TextDecoder();
          let accumulatedContent = "";
          let buffer = "";

          while (true) {
            const { value, done } = await reader.read();

            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            buffer += chunk;

            // Process complete lines from the buffer
            const lines = buffer.split("\n");
            buffer = lines.pop() || ""; // Keep incomplete line in buffer

            for (const line of lines) {
              if (line.trim() === "") continue;

              // Parse SSE format: "data: {json}"
              if (line.startsWith("data: ")) {
                const dataStr = line.substring(6).trim(); // Remove "data: " prefix and trim

                // Skip empty data lines
                if (!dataStr) continue;

                try {
                  // Helper function to safely fix JSON with single quotes
                  function fixJSONQuotes(jsonStr: string): string {
                    let result = "";
                    let inString = false;
                    let escaped = false;

                    for (let i = 0; i < jsonStr.length; i++) {
                      const char = jsonStr[i];

                      if (escaped) {
                        result += char;
                        escaped = false;
                        continue;
                      }

                      if (char === "\\") {
                        result += char;
                        escaped = true;
                        continue;
                      }

                      if (char === '"') {
                        result += char;
                        inString = !inString;
                        continue;
                      }

                      if (char === "'" && !inString) {
                        // Single quote outside of string content - convert to double quote
                        result += '"';
                      } else {
                        // Character inside string content or not a single quote - keep as-is
                        result += char;
                      }
                    }

                    return result;
                  }

                  // First try parsing as-is (for properly formatted JSON)
                  let data: SSEMessage;
                  try {
                    data = JSON.parse(dataStr);
                  } catch (firstError) {
                    // If that fails, try fixing malformed JSON with single quotes
                    const fixedDataStr = fixJSONQuotes(dataStr);
                    data = JSON.parse(fixedDataStr);
                  }

                  // Handle different message types
                  if (data.type === "session_start") {
                    console.log("Session started:", data.session_id);
                    continue;
                  }

                  if (data.type === "content" && data.content) {
                    accumulatedContent += data.content;

                    // Update the assistant message with streaming content
                    setMessages((prev) =>
                      prev.map((msg) =>
                        msg.id === assistantMessageId
                          ? { ...msg, content: accumulatedContent }
                          : msg
                      )
                    );
                  }

                  if (data.type === "end") {
                    console.log("Stream ended");
                    break;
                  }
                } catch (error) {
                  console.error(
                    "Error parsing SSE data:",
                    error,
                    "Raw data:",
                    dataStr
                  );
                }
              }
            }
          }

          // Mark streaming as complete
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMessageId
                ? { ...msg, isStreaming: false }
                : msg
            )
          );

          // Chart generation is now controlled by user via button click
          // No automatic generation
        } catch (error) {
          if (error instanceof Error && error.name === "AbortError") {
            console.log("Request was aborted");
            return;
          }

          console.error("Streaming error:", error);

          // Update with error message
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMessageId
                ? {
                    ...msg,
                    content:
                      "Sorry, I encountered an error while processing your request. Please try again.",
                    isStreaming: false,
                  }
                : msg
            )
          );
        }
      },
      [isGenerating, sessionId, selectedRole]
    );

    // Cleanup on unmount
    useEffect(() => {
      return () => {
        if (abortControllerRef.current) {
          abortControllerRef.current.abort();
        }
      };
    }, []);

    return (
      <div className="flex flex-col h-full">
        {/* Chat Messages - Now a separate component */}
        <MessageList
          messages={messages}
          isGenerating={isGenerating}
          onChartCreated={onChartCreated}
        />

        {/* Input Area - Now a separate component */}
        <ChatInput
          onSendMessage={handleSendMessage}
          isGenerating={isGenerating}
          selectedRole={selectedRole}
          onRoleChange={setSelectedRole}
        />
      </div>
    );
  }
);

ChatInterface.displayName = "ChatInterface";

export default ChatInterface;
