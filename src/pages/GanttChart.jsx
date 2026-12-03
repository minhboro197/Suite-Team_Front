import { useEffect, useState } from "react";
import { Chart } from "react-google-charts";
import { projectApi, taskApi, teamApi } from "../services/api";
import TaskForm from "../components/TaskForm";
import ChatBox from "./ChatBox";
import { useProject, useTeam, useTask } from "../services/useQueryApi";
// Move columns OUTSIDE the component so it doesn't recreate on every render
const columns = [
  [
    { type: "string", label: "Task ID" },
    { type: "string", label: "Task Name" },
    { type: "string", label: "Resource" },
    { type: "date", label: "Start Date" },
    { type: "date", label: "End Date" },
    { type: "number", label: "Duration" },
    { type: "number", label: "Percent Complete" },
    { type: "string", label: "Dependencies" },
  ],
];


const TeamChoice = ({ teams, activeTeam, teamLoading, onTeamChange }) => {

  const handleTeamChange = (e) => {
    const selectedId = Number(e.target.value);
    onTeamChange(selectedId); // Tell the parent component about the change
  };

  return (
    <div className="w-full pb-4">
      <div className="z-0">
        <div className="flex items-center space-x-3">
          <span className="text-xs font-bold uppercase tracking-wider">
            Current Team:
          </span>
          <select
            name="teams"
            id="teams"
            value={activeTeam || ""}
            onChange={handleTeamChange}
            disabled={teamLoading}
            className="w-48 px-3 py-2 bg-slate-50 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-white focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors cursor-pointer shadow-sm disabled:opacity-50"
          >
            {teams?.map((t) => (
              <option key={t.teamId} value={t.teamId}>
                {`Team ${t.teamName}`}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

export default function GanttChart({ taskData }) {
  const [taskInfor, setTaskInfor] = useState(false);
  const [showTaskEdit, setShowTaskEdit] = useState(false);

  const [chartData, setChartData] = useState(columns);
  const [rawTaskData, setRawTaskData] = useState([]);

  // 1. Project Initialization
  const { data: project, isLoading: projectLoading } = useProject();
  const projectId = project?.data?.[0]?.id;

  const [activeProject, setActiveProject] = useState(() => {
    const saved = localStorage.getItem("activeProject");
    return saved !== null ? Number(saved) : undefined;
  });

  useEffect(() => {
    if (!activeProject && projectId) {
      setActiveProject(projectId);
    }
  }, [projectId, activeProject]);

  // 2. Team Initialization
  const { data: team, isLoading: teamLoading } = useTeam(activeProject);
  const teamId = team?.data?.[0]?.teamId;

  const [activeTeam, setActiveTeam] = useState(() => {
    const saved = localStorage.getItem("activeTeam");
    return saved !== null ? Number(saved) : undefined;
  });

  useEffect(() => {
    if (!team?.data) return;
    const isValidTeam = team.data.some((t) => t.teamId === activeTeam);

    if (!isValidTeam && teamId) {
      setActiveTeam(teamId);
      localStorage.setItem("activeTeam", teamId.toString());
    }
  }, [team?.data, teamId, activeTeam]);

  // 3. Fetch Tasks 
  const { data: task, isLoading: taskLoading } = useTask(activeProject, activeTeam);
  const tasks = task?.data;

  const loadTask = async (tasks) => {
    try {
      setRawTaskData(tasks);

      if (!tasks || tasks.length === 0) {
        setChartData(columns);
        return;
      }

      const formattedRows = tasks.map((task) => {
        return [
          String(task.id),
          task.title,
          task.taskPriority,
          new Date(task.startTime),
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
    if (task?.data) {

      taskData(task.data);
    }
  }, [task?.data]);

  // 1. Define your strict color map
  const PRIORITY_COLORS = {
    "HIGH": { color: "#d93025", dark: "#a50e0e", light: "#fce8e6" },
    "MEDIUM": { color: "#f2a900", dark: "#b37d00", light: "#fdf3d9" },
    "LOW": { color: "#1a73e8", dark: "#0d47a1", light: "#e8f0fe" }
  };

  // 2. Find the absolute earliest start date for EACH priority group
  const priorityEarliestDates = {};

  tasks?.forEach(task => {
    const priority = task.taskPriority;
    const taskTime = new Date(task.startTime).getTime();

    // If we haven't seen this priority yet, OR this task starts earlier than the one we recorded, update it
    if (!priorityEarliestDates[priority] || taskTime < priorityEarliestDates[priority]) {
      priorityEarliestDates[priority] = taskTime;
    }
  });

  // 3. Sort the unique priorities based on their earliest dates (this exactly matches Google's read order)
  const orderedPriorities = Object.keys(priorityEarliestDates).sort((a, b) => {
    return priorityEarliestDates[a] - priorityEarliestDates[b];
  });

  // 4. Build the dynamic palette
  const dynamicPalette = orderedPriorities.map(priority =>
    PRIORITY_COLORS[priority] || { color: "#808080", dark: "#4d4d4d", light: "#e6e6e6" } // gray fallback
  );

  // 5. Pass to options
  const options = {
    tooltip: { trigger: "none" },
    gantt: {
      palette: dynamicPalette
    }
  };


  useEffect(() => {
    try {

      loadTask(tasks)
    } catch (error) {
      console.error("Initialization error:", error);
    }
  }, [tasks, activeTeam]);

  // 4. Create the handler to pass down
  const handleTeamSelection = (newTeamId) => {
    setActiveTeam(newTeamId);
    localStorage.setItem("activeTeam", newTeamId.toString());
  };

  const TRACK_HEIGHT = 40;   // height of each task row
  const HEADER_HEIGHT = 80;  // time axis at the bottom

  const rowCount = Math.max(chartData.length - 1, 1);
  const chartHeight = rowCount * TRACK_HEIGHT + HEADER_HEIGHT;


  return (
    <>
      <div className="h-full w-full relative flex flex-col">
        {/* 5. Pass state and handler as props to TeamChoice */}
        <TeamChoice
          teams={team?.data}
          activeTeam={activeTeam}
          teamLoading={teamLoading}
          onTeamChange={handleTeamSelection}
        />
        {/* Absolute Overlays */}
        {showTaskEdit && (
          <TaskForm data={taskInfor} type={'edit'} closeTaskForm={() => setShowTaskEdit(false)} />
        )}
        <ChatBox />

        {/* Main Chart Content */}
        <div className="p-7 flex-1 w-full overflow-x-auto">

          {/* FIX 4: Only render the chart if we have data rows (length > 1), otherwise show a friendly message */}
          {chartData.length > 1 ? (
            <Chart className="min-w-[1400px] h-full w-full"
              chartType="Gantt"
              width="100%"
              height={`${chartHeight}px`}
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
    </>
  );
}