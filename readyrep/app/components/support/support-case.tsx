"use client";

import type React from "react";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";

import styles from "../../../styles/support-case.module.css";

interface ChatMessage {
  id: string;
  text: string;
  timestamp: Date;
  isUser: boolean;
}

type SupportCase = {
  id: string;
  title: string;
  status: "open" | "closed" | "pending";
  date: string;
  description?: string;
};

export function SupportCaseSection() {
  const [activeTab, setActiveTab] = useState<"my-cases" | "new-case">(
    "my-cases"
  );
  const [query, setQuery] = useState("");
  const [myCases, setMyCases] = useState<SupportCase[]>([]);
  const [loading, setLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Mock API responses
  const mockSupportCases = useMemo<SupportCase[]>(
    () => [
      {
        id: "CASE-001",
        title: "Billing inquiry about June statement",
        status: "open",
        date: "2025-01-15",
        description: "Question about unusual charges on June bill",
      },
      {
        id: "CASE-002",
        title: "Service connection request",
        status: "closed",
        date: "2025-01-10",
        description: "Request to connect service at new address",
      },
    ],
    []
  );

  const loadSupportCases = useCallback(async () => {
    setLoading(true);
    try {
      // API functions
      async function getSupportCases(): Promise<SupportCase[]> {
        // Simulate API delay
        await new Promise((resolve) => setTimeout(resolve, 500));
        return mockSupportCases;
      }

      const cases = await getSupportCases();
      setMyCases(cases);
    } catch (error) {
      console.error("[v0] Error loading support cases:", error);
    } finally {
      setLoading(false);
    }
  }, [mockSupportCases]);

  const handleSubmitQuery = async () => {
    if (query.trim()) {
      // Add user message to chat
      const userMessage: ChatMessage = {
        id: Date.now().toString(),
        text: query.trim(),
        timestamp: new Date(),
        isUser: true,
      };

      setChatMessages((prev) => [...prev, userMessage]);
      console.log("[v0] User query:", query.trim());

      // Clear input
      setQuery("");

      // Simulate bot response (placeholder for future API integration)
      setTimeout(() => {
        const botMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          text: "Thank you for your query. We have received your message and will respond shortly. (API integration pending)",
          timestamp: new Date(),
          isUser: false,
        };
        setChatMessages((prev) => [...prev, botMessage]);
        console.log("[v0] Bot response:", botMessage.text);
      }, 1000);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmitQuery();
    }
  };

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, [chatMessages]);

  useEffect(() => {
    if (activeTab === "my-cases") {
      loadSupportCases();
    }
  }, [activeTab, loadSupportCases]);

  return (
    <div className={styles.supportCaseContainer}>
      <div className={styles.tabHeader}>
        {/* <button
          className={`${styles.tab} ${
            activeTab === "my-cases" ? styles.activeTab : styles.inactiveTab
          }`}
          onClick={() => setActiveTab("my-cases")}
        >
          My Cases
        </button> */}
        My Cases
       {/* <button
          className={`${styles.tab} ${
            activeTab === "new-case" ? styles.activeTab : styles.inactiveTab
          }`}
          onClick={() => setActiveTab("new-case")}
        >
          New Case
        </button> */}
      </div>

      <div className={styles.tabContent}>
        {activeTab === "my-cases" ? (
          <div className={styles.myCasesContent}>
            {loading ? (
              <div className={styles.loading}>Loading cases...</div>
            ) : myCases.length > 0 ? (
              <div className={styles.casesList}>
                {myCases.map((supportCase) => (
                  <div key={supportCase.id} className={styles.caseItem}>
                    <div className={styles.caseHeader}>
                      <span className={styles.caseId}>{supportCase.id}</span>
                      <span
                        className={`${styles.caseStatus} ${
                          styles[supportCase.status]
                        }`}
                      >
                        {supportCase.status}
                      </span>
                    </div>
                    <div className={styles.caseTitle}>{supportCase.title}</div>
                    <div className={styles.caseDate}>{supportCase.date}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.emptyCases}>
                <p>No support cases found.</p>
              </div>
            )}
          </div>
        ) : (
          <div className={styles.newCaseContent}>
            <div className={styles.chatContainer} ref={chatContainerRef}>
              {chatMessages.length === 0 ? (
                <div className={styles.chatWelcome}>
                  <p>Welcome to Support Chat! How can we help you today?</p>
                </div>
              ) : (
                <div className={styles.chatMessages}>
                  {chatMessages.map((message) => (
                    <div
                      key={message.id}
                      className={`${styles.chatMessage} ${
                        message.isUser ? styles.userMessage : styles.botMessage
                      }`}
                    >
                      <div className={styles.messageContent}>
                        <p>{message.text}</p>
                        <span className={styles.messageTime}>
                          {message.timestamp.toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* <div className={styles.queryInputContainer}>
              <input
                className={styles.queryInput}
                placeholder="Type your message here..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyPress={handleKeyPress}
                // rows={1}
              />
              <button
                className={styles.submitButton}
                onClick={handleSubmitQuery}
                disabled={!query.trim()}
              >
                <span className={styles.submitIcon}>→</span>
              </button>
            </div> */}
          </div>
        )}
      </div>
    </div>
  );
}
