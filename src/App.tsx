import { useEffect, useRef, useState } from "react";

export default function App() {
  const modalRef = useRef(null);

  const [state, setState] = useState({
    x: 150,
    y: 100,
    width: 500,
    height: 350,
  });

  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [minimized, setMinimized] = useState(false);

  const dragStart = useRef({ x: 0, y: 0 });
  const resizeStart = useRef({ width: 0, height: 0, x: 0, y: 0 });

  /* =========================
     DRAG LOGIC
  ========================= */

  const handleDragStart = (e) => {
    setIsDragging(true);
    dragStart.current = {
      x: e.clientX - state.x,
      y: e.clientY - state.y,
    };
  };

  const handleDragMove = (e) => {
    if (!isDragging) return;

    const newX = e.clientX - dragStart.current.x;
    const newY = e.clientY - dragStart.current.y;

    // Keep inside viewport
    const maxX = window.innerWidth - state.width;
    const maxY = window.innerHeight - state.height;

    setState((prev) => ({
      ...prev,
      x: Math.max(0, Math.min(newX, maxX)),
      y: Math.max(0, Math.min(newY, maxY)),
    }));
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  /* =========================
     RESIZE LOGIC (bottom-right corner)
  ========================= */

  const handleResizeStart = (e) => {
    e.stopPropagation();
    setIsResizing(true);

    resizeStart.current = {
      width: state.width,
      height: state.height,
      x: e.clientX,
      y: e.clientY,
    };
  };

  const handleResizeMove = (e) => {
    if (!isResizing) return;

    const deltaX = e.clientX - resizeStart.current.x;
    const deltaY = e.clientY - resizeStart.current.y;

    const newWidth = resizeStart.current.width + deltaX;
    const newHeight = resizeStart.current.height + deltaY;

    setState((prev) => ({
      ...prev,
      width: Math.max(300, newWidth),
      height: Math.max(200, newHeight),
    }));
  };

  const handleResizeEnd = () => {
    setIsResizing(false);
  };

  /* =========================
     GLOBAL LISTENERS
  ========================= */

  useEffect(() => {
    window.addEventListener("mousemove", handleDragMove);
    window.addEventListener("mouseup", handleDragEnd);

    window.addEventListener("mousemove", handleResizeMove);
    window.addEventListener("mouseup", handleResizeEnd);

    return () => {
      window.removeEventListener("mousemove", handleDragMove);
      window.removeEventListener("mouseup", handleDragEnd);

      window.removeEventListener("mousemove", handleResizeMove);
      window.removeEventListener("mouseup", handleResizeEnd);
    };
  });

  /* =========================
     RENDER
  ========================= */

  return (
    <div
      ref={modalRef}
      style={{
        position: "fixed",
        left: state.x,
        top: state.y,
        width: minimized ? 250 : state.width,
        height: minimized ? 50 : state.height,
        background: "white",
        border: "1px solid #ccc",
        borderRadius: 10,
        boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        transition: "height 0.2s ease",
      }}>
      {/* Header */}
      <div
        onMouseDown={handleDragStart}
        style={{
          height: 50,
          background: "#222",
          color: "white",
          padding: "0 12px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          cursor: "move",
        }}>
        <span>Custom Modal</span>
        <button
          onClick={() => setMinimized((v) => !v)}
          style={{
            background: "transparent",
            border: "none",
            color: "white",
            cursor: "pointer",
          }}>
          {minimized ? "+" : "-"}
        </button>
      </div>

      {!minimized && (
        <div style={{ flex: 1, padding: 16 }}>
          <p>Drag from header.</p>
          <p>Resize from bottom-right corner.</p>
        </div>
      )}

      {/* Resize Handle */}
      {!minimized && (
        <div
          onMouseDown={handleResizeStart}
          style={{
            width: 16,
            height: 16,
            position: "absolute",
            bottom: 0,
            right: 0,
            cursor: "nwse-resize",
            background: "transparent",
          }}
        />
      )}
    </div>
  );
}
