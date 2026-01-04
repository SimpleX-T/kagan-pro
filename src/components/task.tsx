import type { DragEvent } from "react";
import type { Task } from "../types";

export function Task({ task }: { task: Task }) {
  const handleDragStart = (event: DragEvent) => {
    event.dataTransfer.clearData();

    event.dataTransfer.setData("text/plain", task.id);
  };

  const handleDragStop = (event: DragEvent) => {
    event.dataTransfer.clearData();
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragStop}
      className={`rounded-lg shadow-xs shadow-[#101F23] p-4 bg-[#305D69] cursor-pointer hover:-translate-y-0.5 transition-all duration-300 hover:-rotate-2 origin-bottom-right hover:shadow-lg hover:shadow-[#101F23cb]`}
      id={task.id}
    >
      <div
        className="pr-6 relative w-full"
        style={{
          opacity: task.status === "COMPLETED" ? 0.5 : 1,
        }}
        title={task.title}
      >
        <h2 className="text-lg font-medium truncate mb-2">{task.title}</h2>
        <p className="text-sm text-[#96C3CF]">{task.description}</p>
      </div>
    </div>
  );
}
