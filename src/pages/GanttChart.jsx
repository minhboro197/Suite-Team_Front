import { useEffect, useState } from "react";
import { Chart } from "react-google-charts";
import { projectApi, taskApi, teamApi } from "../services/api";
import TaskForm from "../components/TaskForm";
import ChatBox from "./ChatBox";

// Move columns OUTSIDE the component so it doesn't recreate on every render
const columns = [
  [
    { type: "string", label: "Task ID" },
    { type: "string", label: "Task Name" },
    { type: "date", label: "Start Date" },
    { type: "date", label: "End Date" },
    { type: "number", label: "Duration" },
    { type: "number", label: "Percent Complete" },
    { type: "string", label: "Dependencies" },
  ],
];

export default function GanttChart() {
  const [activeTeam, setActiveTeam] = useState(Number(localStorage.getItem("activeTeam")) || null);
  const [activeProject, setActiveProject] = useState(Number(localStorage.getItem("activeProject")) || null);
  const [taskInfor, setTaskInfor] = useState(false);
  const [showTaskEdit, setShowTaskEdit] = useState(false);

  // FIX 1: Initialize chartData with the columns array so it's never completely empty
  const [chartData, setChartData] = useState(columns);
  const [rawTaskData, setRawTaskData] = useState([]);

  const loadProject = async () => {
    try {
      const response = await projectApi.getAllProject();
      if (response.data.length) {
        localStorage.setItem("activeProject", response.data[0].id);
        return response.data[0].id;
      }
    } catch (error) {
      console.error("Failed to fetch projects:", error);
    }
  };

  const loadTeam = async (projectId) => {
    try {
      const response = await teamApi.getAllTeam(projectId);
      if (response.data.length) {
        localStorage.setItem("activeTeam", response.data[0].teamId);
      }
    } catch (error) {
      console.error("Failed to load team", error);
    }
  };

  const loadTask = async (projectId) => {
    try {
      const response = await taskApi.getAllTask(projectId);
      const tasks = response.data;
      setRawTaskData(tasks);

      // FIX 2: Check if tasks array is empty to prevent chart crashes
      if (!tasks || tasks.length === 0) {
        setChartData(columns); // Just set headers
        return;
      }

      const formattedRows = tasks.map((task) => {
        return [
          String(task.id),
          task.title,
          new Date(task.startTime), // Ensure these are valid date strings from the API
          new Date(task.endTime),
          null,
          100,
          null,
        ];
      });

      setChartData([...columns, ...formattedRows]);
    } catch (error) {
      console.error("Failed to load tasks", error);
    }
  };

  useEffect(() => {
    const initialize = async () => {
      try {
        const id = await loadProject();
        if (id) {
          await loadTeam(id);
          await loadTask(id);
        }
      } catch (error) {
        console.error("Initialization error:", error);
      }
    };
    initialize();
  }, []);

  const options = {
    tooltip: { trigger: "none" },
    gantt: {
      palette: [
        { color: "#d93025", dark: "#a50e0e", light: "#fce8e6" },
        { color: "#1a73e8", dark: "#0d47a1", light: "#e8f0fe" },
      ]
    }
  };

  return (
    // FIX 3: Changed h-screen to h-full so it fits perfectly inside your AppLayout
    <div className="h-full w-full relative flex flex-col">

      {/* Absolute Overlays */}
      {showTaskEdit && (
        <TaskForm data={taskInfor} closeTaskForm={() => setShowTaskEdit(false)} />
      )}
      <ChatBox />

      {/* Main Chart Content */}
      <div className="p-7 flex-1 w-full overflow-x-auto">

        {/* FIX 4: Only render the chart if we have data rows (length > 1), otherwise show a friendly message */}
        {chartData.length > 1 ? (
          <Chart className="min-w-[1400px] h-full w-full"
            chartType="Gantt"
            width="100%"
            height="400px"
            options={options}
            data={chartData}
            chartEvents={[
              {
                eventName: "select",
                callback: ({ chartWrapper }) => {
                  const chart = chartWrapper.getChart();
                  const selection = chart.getSelection();

                  if (selection.length === 1) {
                    const selectedRow = selection[0].row;
                    const dataTable = chartWrapper.getDataTable();
                    const taskId = dataTable.getValue(selectedRow, 0);

                    setShowTaskEdit(true);
                    setTaskInfor(rawTaskData.find(task => String(task.id) === taskId));
                  }
                },
              },
            ]}
          />
        ) : (
          <div className="flex items-center justify-center h-64 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 text-gray-500">
            <p>No tasks found for this project. Create one to see the Gantt timeline!</p>
          </div>
        )}
      </div>
    </div>
  );
}