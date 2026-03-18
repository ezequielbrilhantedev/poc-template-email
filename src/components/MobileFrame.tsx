import React from "react";

interface MobileFrameProps {
  children: React.ReactNode;
}

export default function MobileFrame({ children }: MobileFrameProps) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "20px",
        background: "#1f2937",
      }}
    >
      <div
        style={{
          width: "375px",
          height: "667px",
          background: "#000",
          borderRadius: "36px",
          padding: "12px",
          boxShadow:
            "0 20px 60px rgba(0,0,0,0.5), inset 0 0 6px rgba(255,255,255,0.1)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "0",
            left: "50%",
            transform: "translateX(-50%)",
            width: "150px",
            height: "28px",
            background: "#000",
            borderRadius: "0 0 20px 20px",
            zIndex: 10,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: "10px",
              left: "50%",
              transform: "translateX(-50%)",
              width: "60px",
              height: "6px",
              background: "#1a1a1a",
              borderRadius: "3px",
            }}
          />
        </div>

        <div
          style={{
            width: "100%",
            height: "100%",
            background: "#fff",
            borderRadius: "28px",
            overflow: "hidden",
            position: "relative",
          }}
        >
          <style>
            {`
              .mobile-frame-content::-webkit-scrollbar {
                display: none;
              }
              .mobile-frame-content {
                -ms-overflow-style: none;
                scrollbar-width: none;
              }
            `}
          </style>
          <div
            className="mobile-frame-content"
            style={{
              width: "100%",
              height: "100%",
              overflowY: "auto",
              overflowX: "hidden",
            }}
          >
            {children}
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            bottom: "8px",
            left: "50%",
            transform: "translateX(-50%)",
            width: "140px",
            height: "5px",
            background: "#333",
            borderRadius: "3px",
          }}
        />
      </div>
    </div>
  );
}
