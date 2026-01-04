import { useRef, type DragEvent } from "react";
import type { Column, Task as TaskType } from "../types";
import { Task } from "./task";

export function Column({
  tasks,
  column,
  dropHandler,
}: {
  tasks: TaskType[];
  column: Column;
  dropHandler: (taskId: string, status: TaskType["status"]) => void;
}) {
  const dropRef = useRef<HTMLDivElement | null>(null);

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();

    const taskId = e.dataTransfer.getData("text");

    if (!taskId) return;

    dropHandler(taskId, column.id);
  };

  return (
    <div
      onDrop={handleDrop}
      ref={dropRef}
      onDragOver={handleDragOver}
      className="rounded-2xl bg-[#203E46] text-[#EEF5F7] p-6"
    >
      <div className="border-b border-dashed border-[#509CAF] mb-6">
        <h3 className="font-semibold text-xl mb-2">{column.title}</h3>
      </div>

      <div className="flex flex-col gap-4 overflow-y-auto max-h-145 h-full w-full">
        {tasks.map((task) => {
          return <Task task={task} key={task.id} />;
        })}
      </div>
    </div>
  );
}
