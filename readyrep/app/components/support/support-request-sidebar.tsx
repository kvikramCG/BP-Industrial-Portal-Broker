"use client";

import { useEffect, useRef, useState } from "react";
import axios from "axios";
import type { SupportRequest } from "./requests-table";
import styles from "../../../styles/support-request-sidebar.module.css";
import SkeletonCard from "../ui/skeleton-card";

type SupportRequestSidebarProps = {
  isOpen: boolean;
  supportCase: SupportRequest | null;
  onClose: () => void;
};

type CaseDetail = {
  caseId: string;
  createdOn: string;
  contractId: string;
  meter: string;
  requestType: string;
  priority: string;
  subject: string;
  comments: string;
  status: string;
  serviceRep: string;
  closedDate: string;
};

type ChatMessage = {
  messageId: string;
  caseId: string;
  sender: "ServiceRep" | "Customer";
  senderName: string;
  text: string;
  sentAt: string;
};

function formatTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function formatDateLabel(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleDateString("en-US", {
    month: "numeric",
    day: "numeric",
    year: "numeric",
  });
}

function groupMessagesByDate(messages: ChatMessage[]): { date: string; msgs: ChatMessage[] }[] {
  const groups: { date: string; msgs: ChatMessage[] }[] = [];
  for (const msg of messages) {
    const label = formatDateLabel(msg.sentAt);
    const last = groups[groups.length - 1];
    if (last && last.date === label) {
      last.msgs.push(msg);
    } else {
      groups.push({ date: label, msgs: [msg] });
    }
  }
  return groups;
}

function getPriorityClass(priority: string, styles: Record<string, string>): string {
  if (priority === "HIGH") return styles.priorityHigh;
  if (priority === "MEDIUM") return styles.priorityMedium;
  return styles.priorityLow;
}

export function SupportRequestSidebar({
  isOpen,
  supportCase,
  onClose,
}: SupportRequestSidebarProps) {
  const [caseDetail, setCaseDetail] = useState<CaseDetail | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [sending, setSending] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen || !supportCase) {
      setCaseDetail(null);
      setChatMessages([]);
      return;
    }

    const caseId = supportCase.caseNumber;
    setLoading(true);

    const token =
      sessionStorage.getItem("token") ??
      sessionStorage.getItem("accessToken") ??
      sessionStorage.getItem("bearerToken");

    const headers = {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    const base = "https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net";

    Promise.all([
      axios.get<{ lastUpdated: string; case: CaseDetail }>(
        `${base}/api/GetSupportCaseById?caseId=${encodeURIComponent(caseId)}`,
        { headers }
      ),
      axios.get<{ caseId: string; messages: ChatMessage[] }>(
        `${base}/api/GetCaseChat?caseId=${encodeURIComponent(caseId)}`,
        { headers }
      ),
    ])
      .then(([detailRes, chatRes]) => {
        setCaseDetail(detailRes.data.case);
        setChatMessages(chatRes.data.messages ?? []);
      })
      .catch((err) => {
        console.error("Failed to load case details or chat:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [isOpen, supportCase?.caseNumber]);

  useEffect(() => {
    if (!loading) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, loading]);

  const handleSend = async () => {
    const text = messageText.trim();
    if (!text || !supportCase || sending) return;

    const token =
      sessionStorage.getItem("token") ??
      sessionStorage.getItem("accessToken") ??
      sessionStorage.getItem("bearerToken");

    setSending(true);
    try {
      const { data } = await axios.post<ChatMessage>(
        `https://cg-bp-industrial-portal-pocappsvc-fkffedb0egexgghw.centralus-01.azurewebsites.net/api/SendMessage`,
        { text, CaseId: supportCase.caseNumber },
        {
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );
      setChatMessages((prev) => [...prev, data]);
      setMessageText("");
    } catch (err) {
      console.error("Failed to send message:", err);
    } finally {
      setSending(false);
    }
  };

  if (!isOpen || !supportCase) return null;

  const display = caseDetail ?? {
    caseId: supportCase.caseNumber,
    createdOn: supportCase.createdOn,
    contractId: supportCase.contractId,
    meter: supportCase.meter,
    requestType: supportCase.requestType,
    priority: supportCase.priority,
    subject: supportCase.subject,
    comments: supportCase.comments,
    status: supportCase.status,
    serviceRep: supportCase.serviceRep,
    closedDate: supportCase.closedDate,
  };

  const priorityClass = getPriorityClass(display.priority, styles);
  const messageGroups = groupMessagesByDate(chatMessages);

  return (
    <div className={styles.overlay}>
      <aside className={styles.sidebar} role="dialog" aria-modal="true">
        <div className={styles.header}>
          <h2 className={styles.title}>Support Request</h2>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close support request sidebar"
          >
            ✕
          </button>
        </div>

        <div className={styles.content}>
          {loading ? (
            <>
              <SkeletonCard height={40} />
              <SkeletonCard height={60} />
              <SkeletonCard height={60} />
              <SkeletonCard height={60} />
              <SkeletonCard height={200} />
            </>
          ) : (
            <>
              <div className={styles.caseHeaderRow}>
                <p className={styles.caseNumber}>{display.caseId}</p>
                {display.priority && (
                  <span className={`${styles.priorityTag} ${priorityClass}`}>
                    {display.priority}
                  </span>
                )}
              </div>

              <div className={styles.metaBlock}>
                <p className={styles.metaLabel}>Meter</p>
                <p className={styles.metaValue}>{display.meter || "—"}</p>
              </div>

              <div className={styles.metaBlock}>
                <p className={styles.metaLabel}>Request type</p>
                <p className={styles.metaValue}>{display.requestType || "—"}</p>
              </div>

              <div className={styles.metaBlock}>
                <p className={styles.metaLabel}>Subject</p>
                <p className={styles.metaValue}>{display.subject || "—"}</p>
              </div>

              <div className={styles.metaBlock}>
                <p className={styles.metaLabel}>Comment</p>
                <p className={styles.metaValue}>{display.comments || "—"}</p>
              </div>

              <div className={styles.metaGrid}>
                <div>
                  <p className={styles.metaLabel}>Created on</p>
                  <p className={styles.metaValue}>{display.createdOn}</p>
                </div>
                <div>
                  <p className={styles.metaLabel}>Assigned service rep</p>
                  <p className={styles.metaValue}>{display.serviceRep || "N/A"}</p>
                </div>
              </div>

              <div className={styles.chatWrap}>
                {messageGroups.length === 0 ? (
                  <p className={styles.dateSeparator}>No messages yet</p>
                ) : (
                  messageGroups.map((group) => (
                    <div key={group.date}>
                      <div className={styles.dateSeparator}>{group.date}</div>
                      {group.msgs.map((msg) => (
                        <div key={msg.messageId}>
                          {msg.sender === "ServiceRep" ? (
                            <>
                              <div className={styles.chatBubbleAgent}>{msg.text}</div>
                              <p className={styles.chatTimeAgent}>{formatTime(msg.sentAt)}</p>
                            </>
                          ) : (
                            <>
                              <div className={styles.chatBubbleUser}>{msg.text}</div>
                              <p className={styles.chatTimeUser}>{formatTime(msg.sentAt)}</p>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  ))
                )}
                <div ref={chatEndRef} />
              </div>
            </>
          )}
        </div>

        <div className={styles.footer}>
          <textarea
            className={styles.messageInput}
            placeholder="Type Here..."
            aria-label="Type message"
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            disabled={sending}
          />
          <div className={styles.footerButtons}>
            <button type="button" className={styles.cancelButton} onClick={onClose} disabled={sending}>
              Cancel
            </button>
            <button type="button" className={styles.sendButton} onClick={handleSend} disabled={sending || !messageText.trim()}>
              {sending ? "Sending..." : "Send"}
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
