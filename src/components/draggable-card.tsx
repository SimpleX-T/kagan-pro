import { useEffect, useRef, useState } from "react";

export default function DraggableCard() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [size, setSize] = useState({ width: 200, height: 200 });
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);

  const dragStart = useRef({ x: 0, y: 0 });
  const initialPos = useRef({ x: 0, y: 0 });
  const initialSize = useRef({ width: 0, height: 0 });

  const minWidth = 100;
  const minHeight = 100;

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const dx = e.clientX - dragStart.current.x;
        const dy = e.clientY - dragStart.current.y;
        setPosition({
          x: initialPos.current.x + dx,
          y: initialPos.current.y + dy,
        });
      } else if (isResizing) {
        const dx = e.clientX - dragStart.current.x;
        const dy = e.clientY - dragStart.current.y;
        setSize({
          width: Math.max(minWidth, initialSize.current.width + dx),
          height: Math.max(minHeight, initialSize.current.height + dy),
        });
      }
    };

    const handleMouseUp = () => {
      if (isDragging) setIsDragging(false);
      if (isResizing) setIsResizing(false);
      document.body.style.userSelect = "auto";
    };

    if (isDragging || isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, isResizing]);

  const handleDragStart = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY };
    initialPos.current = { ...position };
    document.body.style.userSelect = "none";
  };

  const handleResizeStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsResizing(true);
    dragStart.current = { x: e.clientX, y: e.clientY };
    initialSize.current = { ...size };
    document.body.style.userSelect = "none";
  };

  return (
    <div
      className={`bg-[#101F23cb] border border-gray-300 rounded-lg shadow-xl overflow-hidden flex flex-col ${
        isDragging ? "z-50 shadow-2xl" : "z-0"
      }`}
      style={{
        position: "relative",
        left: position.x,
        top: position.y,
        width: size.width,
        height: size.height,
        transition: isDragging || isResizing ? "none" : "box-shadow 0.2s",
      }}
    >
      {/* Drag Handle */}
      <div
        className="h-8 bg-[#305D69] border-b border-gray-200 cursor-move flex items-center px-3 select-none"
        onMouseDown={handleDragStart}
      >
        <div className="w-full h-full flex items-center">
          <span className="text-sm font-medium text-[#101F23cb]">
            Draggable Card
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 overflow-auto">
        <p className="text-gray-700">This card is draggable and resizable.</p>
      </div>

      {/* Resize Handle */}
      <div
        className="absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize flex items-center justify-center"
        onMouseDown={handleResizeStart}
      >
        <div className="w-2 h-2 bg-gray-400 rounded-sm transform translate-x-[-2px] translate-y-[-2px]" />
      </div>
    </div>
  );
}
