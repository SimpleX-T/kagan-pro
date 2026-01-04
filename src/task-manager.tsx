import { useState } from "react";
import type { Column as ColumnType, Task } from "./types";
import { Column } from "./components/column";
import { INITIAL_TASKS } from "./constants";
import { Trash2 } from "lucide-react";

const COLUMNS: ColumnType[] = [
  { id: "TODO", title: "To Do" },
  { id: "IN_PROGRESS", title: "In Progress" },
  { id: "COMPLETED", title: "Completed" },
];

export default function TaskManager() {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);

  const handleUpdateStatus = (taskId: string, status: Task["status"]) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) => (task.id === taskId ? { ...task, status } : task))
    );
  };

  return (
    <main className="bg-[#101F23] w-full h-dvh text-white flex items-center justify-center">
      <section className="p-4 w-full max-w-7xl overflow-y-auto mx-auto border border-[#96C3CFcb] rounded-xl relative">
        <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-8">
          {COLUMNS.map((col) => {
            return (
              <Column
                key={col.id}
                dropHandler={handleUpdateStatus}
                column={col}
                tasks={tasks.filter((task) => task.status === col.id)}
              />
            );
          })}
        </div>

        <div className="rounded-full group bg-[#B9D7DF] hover:bg-[#e06464] p-1 w-20 aspect-square transition-all duration-500 cursor-pointer absolute -bottom-4 translate-y-full opacity-0 hover:opacity-100 left-1/2 -translate-x-1/2">
          <div className="rounded-full bg-[#305D69] w-full h-full group-hover:bg-transparent transition-colors flex items-center justify-center duration-200">
            <Trash2
              size={30}
              className="text-[#509CAF] group-hover:text-[#B9D7DF]"
            />
          </div>
        </div>
      </section>
    </main>
  );
}
