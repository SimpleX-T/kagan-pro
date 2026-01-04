import { useState, useRef, useEffect } from "react";
import { resolveCollisions, type LayoutItem } from "./utils/layout";

const GRID_COLS = 12;
const ROW_HEIGHT = 80;
const MARGIN = 10;

// Helper to snap pixels to grid units
const snapToGrid = (
  x: number,
  y: number,
  w: number,
  h: number,
  colWidth: number
) => {
  const snappedX = Math.round(x / (colWidth + MARGIN));
  const snappedY = Math.round(y / (ROW_HEIGHT + MARGIN));
  const snappedW = Math.round(w / (colWidth + MARGIN));
  const snappedH = Math.round(h / (ROW_HEIGHT + MARGIN));

  return {
    x: Math.max(0, Math.min(snappedX, GRID_COLS - snappedW)), // Bound X
    y: Math.max(0, snappedY), // Bound Y
    w: Math.max(1, snappedW), // Min width 1
    h: Math.max(1, snappedH), // Min height 1
  };
};

export default function SmartDashboard() {
  const [layout, setLayout] = useState<LayoutItem[]>([
    { id: "1", x: 0, y: 0, w: 4, h: 4, content: "Chart" },
    { id: "2", x: 4, y: 0, w: 4, h: 2, content: "News" },
    { id: "3", x: 8, y: 0, w: 4, h: 3, content: "Feed" },
  ]);

  const [containerWidth, setContainerWidth] = useState(1200);
  const containerRef = useRef<HTMLDivElement>(null);

  // Responsive column width calculation
  useEffect(() => {
    if (!containerRef.current) return;
    const updateWidth = () =>
      setContainerWidth(containerRef.current.offsetWidth);
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  const colWidth = (containerWidth - MARGIN * (GRID_COLS - 1)) / GRID_COLS;

  // --- THE CORE LOGIC ---
  const handleChange = (
    id: string,
    newPixels: { x: number; y: number; w: number; h: number }
  ) => {
    setLayout((prevLayout) => {
      // 1. Find the item we are moving/resizing
      const itemIndex = prevLayout.findIndex((i) => i.id === id);
      const currentItem = prevLayout[itemIndex];

      // 2. Calculate its new Grid Coordinates
      const snapped = snapToGrid(
        newPixels.x,
        newPixels.y,
        newPixels.w,
        newPixels.h,
        colWidth
      );

      // 3. Create a new Item object with the new coords
      const updatedItem = { ...currentItem, ...snapped };

      // 4. Update the array with the new item position
      let newLayout = [...prevLayout];
      newLayout[itemIndex] = updatedItem;

      // 5. RUN PHYSICS: Push everything else out of the way
      // We pass the entire layout, and the specific item that caused the change
      newLayout = resolveCollisions(newLayout, updatedItem);

      return newLayout;
    });
  };

  return (
    <div className="p-10 min-h-screen bg-[#101F23]">
      <div
        ref={containerRef}
        className="relative w-full h-[1000px] border border-gray-700 rounded-xl bg-[#0b1619]"
      >
        {layout.map((item) => (
          <GridItem
            key={item.id}
            data={item}
            colWidth={colWidth}
            rowHeight={ROW_HEIGHT}
            margin={MARGIN}
            onChange={handleChange}
          />
        ))}
      </div>
    </div>
  );
}

interface GridItemProps {
  data: LayoutItem;
  colWidth: number;
  rowHeight: number;
  margin: number;
  onChange: (
    id: string,
    newPixels: { x: number; y: number; w: number; h: number }
  ) => void;
}

function GridItem({
  data: { id, x, y, w, h, content },
  colWidth,
  onChange,
}: GridItemProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);

  // Temporary state for smooth visual updates while dragging
  const [tempState, setTempState] = useState({ x: 0, y: 0, w: 0, h: 0 });
  const startMouse = useRef({ x: 0, y: 0 });

  // Calculate Pixel Geometry from Grid Units
  const getPixels = (
    gridX: number,
    gridY: number,
    gridW: number,
    gridH: number
  ) => ({
    x: gridX * (colWidth + MARGIN),
    y: gridY * (ROW_HEIGHT + MARGIN),
    w: gridW * colWidth + (gridW - 1) * MARGIN,
    h: gridH * ROW_HEIGHT + (gridH - 1) * MARGIN,
  });

  // Current visual position (either dragging state or settled grid state)
  const currentPixels =
    isDragging || isResizing ? tempState : getPixels(x, y, w, h);

  // --- DRAG HANDLERS ---
  const handleMouseDown = (e: MouseEvent, type: string) => {
    e.stopPropagation();
    const isResize = type === "resize";

    if (isResize) setIsResizing(true);
    else setIsDragging(true);

    startMouse.current = { x: e.clientX, y: e.clientY };
    setTempState(getPixels(x, y, w, h)); // Initialize temp state with current position

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startMouse.current.x;
      const deltaY = moveEvent.clientY - startMouse.current.y;

      setTempState((prev) => {
        const base = getPixels(x, y, w, h);
        if (isResize) {
          return {
            ...prev,
            w: Math.max(50, base.w + deltaX),
            h: Math.max(50, base.h + deltaY),
          };
        } else {
          return { ...prev, x: base.x + deltaX, y: base.y + deltaY };
        }
      });
    };

    const handleMouseUp = () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);

      // Final commit to parent
      // We pass the temp pixels, the parent will snap them to grid
      setTempState((final) => {
        onChange(id, final);
        return final;
      });

      setIsDragging(false);
      setIsResizing(false);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  return (
    <div
      style={{
        position: "absolute",
        left: currentPixels.x,
        top: currentPixels.y,
        width: currentPixels.w,
        height: currentPixels.h,
        transition: isDragging || isResizing ? "none" : "all 0.2s ease-out",
        zIndex: isDragging || isResizing ? 50 : 10,
      }}
      className="bg-[#152a2f] border border-[#305D69] rounded flex flex-col shadow-xl select-none group"
    >
      {/* DRAG HANDLE (Top Bar) */}
      <div
        onMouseDown={(e) => handleMouseDown(e, "drag")}
        className="h-6 bg-[#305D69] cursor-move flex items-center px-2"
      >
        <span className="text-xs font-bold text-[#bfe0e8]">{content}</span>
      </div>

      <div className="flex-1 p-2 text-gray-400 text-xs font-mono">
        {w}x{h}
      </div>

      {/* RESIZE HANDLE (Bottom Right) */}
      <div
        onMouseDown={(e) => handleMouseDown(e, "resize")}
        className="absolute bottom-1 right-1 w-4 h-4 cursor-nwse-resize flex items-end justify-end p-1 opacity-0 group-hover:opacity-100"
      >
        <div className="w-2 h-2 border-r-2 border-b-2 border-[#5a8c99]" />
      </div>
    </div>
  );
}

// import DraggableCard from "./components/draggable-card";

// export default function GridLayout() {
//   return (
//     <main className="bg-[#101F23] w-full h-dvh text-white flex items-center justify-center">
//       <section className="p-4 w-full max-w-3xl overflow-y-auto mx-auto border border-[#96C3CFcb] rounded-xl relative">
//         <div className="w-full grid grid-cols-3 gap-8 grid-rows-3">
//           {Array.from({ length: 9 }).map((_, index) => (
//             <DraggableCard key={index} />
//           ))}
//         </div>
//       </section>
//     </main>
//   );
// }
