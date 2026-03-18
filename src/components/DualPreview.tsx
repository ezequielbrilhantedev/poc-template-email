import { useState } from "react";
import PreviewFrame from "./PreviewFrame";
import MobileFrame from "./MobileFrame";
import type { Vars } from "../types";

interface DualPreviewProps {
  html: string;
  css?: string;
  vars: Vars;
}

type ViewMode = "desktop" | "mobile";

export default function DualPreview({ html, css, vars }: DualPreviewProps) {
  const [activeTab, setActiveTab] = useState<ViewMode>("desktop");

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          gap: "8px",
          padding: "12px",
          background: "#f9fafb",
          borderBottom: "1px solid #e5e7eb",
        }}
      >
        <button
          onClick={() => setActiveTab("desktop")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "10px 16px",
            background: activeTab === "desktop" ? "#fff" : "transparent",
            border:
              activeTab === "desktop"
                ? "1px solid #e5e7eb"
                : "1px solid transparent",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: activeTab === "desktop" ? "600" : "400",
            color: activeTab === "desktop" ? "#1f2937" : "#6b7280",
            transition: "all 0.2s",
            boxShadow:
              activeTab === "desktop" ? "0 1px 3px rgba(0,0,0,0.1)" : "none",
          }}
        >
          <span style={{ fontSize: "18px" }}>🖥️</span>
          <span>Desktop</span>
          <span
            style={{
              fontSize: "11px",
              color: "#6b7280",
              background: "#e5e7eb",
              padding: "2px 6px",
              borderRadius: "4px",
            }}
          >
            max 1280px
          </span>
        </button>

        <button
          onClick={() => setActiveTab("mobile")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "10px 16px",
            background: activeTab === "mobile" ? "#fff" : "transparent",
            border:
              activeTab === "mobile"
                ? "1px solid #e5e7eb"
                : "1px solid transparent",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: activeTab === "mobile" ? "600" : "400",
            color: activeTab === "mobile" ? "#1f2937" : "#6b7280",
            transition: "all 0.2s",
            boxShadow:
              activeTab === "mobile" ? "0 1px 3px rgba(0,0,0,0.1)" : "none",
          }}
        >
          <span style={{ fontSize: "18px" }}>📱</span>
          <span>Mobile</span>
          <span
            style={{
              fontSize: "11px",
              color: "#6b7280",
              background: "#e5e7eb",
              padding: "2px 6px",
              borderRadius: "4px",
            }}
          >
            375px
          </span>
        </button>
      </div>

      <div
        style={{
          flex: 1,
          overflow: "auto",
          background: activeTab === "mobile" ? "#1f2937" : "#f6f7fb",
        }}
      >
        {activeTab === "desktop" ? (
          <PreviewFrame html={html} css={css} vars={vars} viewMode="desktop" />
        ) : (
          <MobileFrame>
            <PreviewFrame html={html} css={css} vars={vars} viewMode="mobile" />
          </MobileFrame>
        )}
      </div>
    </div>
  );
}
