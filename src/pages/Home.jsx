// src/pages/Home.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import CreateTeamForm from "../components/CreateTeamForm";

export default function Home() {
  const [isCreateTeam, setIsCreateTeam] = useState(false);
  const [isCreateProject, setIsCreateProject] = useState(false);
  const [isCreateTask, setIsCreateTask] = useState(false);

  const [teamForm, setTeamForm] = useState({ name: "", });
  const [projectForm, setProjectForm] = useState({ name: "", description: "" });
  const [taskForm, setTaskForm] = useState({
    assignedTo: "",
    title: "",
    description: "",
  });

  const navigate = useNavigate();

  // Handle input changes for each form separately
  const handleTeamChange = (e) =>
    setTeamForm({ ...teamForm, [e.target.name]: e.target.value });

  const handleProjectChange = (e) =>
    setProjectForm({ ...projectForm, [e.target.name]: e.target.value });

  const handleTaskChange = (e) =>
    setTaskForm({ ...taskForm, [e.target.name]: e.target.value });

  // Handle submit for each form (placeholder)
  const handleTeamSubmit = (e) => {
    e.preventDefault();
    //console.log("Team submitted:", teamForm);
    setIsCreateTeam(false);
  };

  const handleProjectSubmit = (e) => {
    e.preventDefault();
    //console.log("Project submitted:", projectForm);
    setIsCreateProject(false);
  };

  const handleTaskSubmit = (e) => {
    e.preventDefault();
    //console.log("Task submitted:", taskForm);
    setIsCreateTask(false);
  };

  return (
    <div className="flex h-screen flex-col items-center justify-center gap-6">
      <h1 className="mb-6 text-2xl font-bold">Dashboard</h1>

      {/* Buttons */}
      <div className="flex gap-4">
        <button
          onClick={() => setIsCreateTeam(true)}
          className="rounded-xl bg-blue-600 px-4 py-2 text-white shadow hover:bg-blue-700"
        >
          Create Team
        </button>
        <button
          onClick={() => setIsCreateProject(true)}
          className="rounded-xl bg-green-600 px-4 py-2 text-white shadow hover:bg-green-700"
        >
          Create Project
        </button>
        <button
          onClick={() => setIsCreateTask(true)}
          className="rounded-xl bg-purple-600 px-4 py-2 text-white shadow hover:bg-purple-700"
        >
          Create Task
        </button>
      </div>

      {/* Team Form Modal */}
      {isCreateTeam && (
        <CreateTeamForm
          onClose={() => setIsCreateTeam(false)}
          onSubmit={handleTeamSubmit}
        />
      )}

      {/* Project Form Modal */}
      {isCreateProject && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">
          <form
            onSubmit={handleProjectSubmit}
            className="w-96 rounded-2xl p-6 shadow-lg"
          >
            <h2 className="mb-4 text-xl font-bold">Create Project</h2>
            <input
              type="text"
              name="name"
              placeholder="Project Name"
              value={projectForm.name}
              onChange={handleProjectChange}
              className="mb-3 w-full rounded border px-3 py-2"
              required
            />
            <textarea
              name="description"
              placeholder="Description"
              value={projectForm.description}
              onChange={handleProjectChange}
              className="mb-3 w-full rounded border px-3 py-2"
              required
            />
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsCreateProject(false)}
                className="rounded bg-gray-300 px-3 py-1"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded bg-green-600 px-3 py-1 text-white"
              >
                Submit
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Task Form Modal */}
      {isCreateTask && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">
          <form
            onSubmit={handleTaskSubmit}
            className="w-96 rounded-2xl p-6 shadow-lg"
          >
            <h2 className="mb-4 text-xl font-bold">Create Task</h2>
            <input
              type="text"
              name="assignedTo"
              placeholder="Assigned To"
              value={taskForm.assignedTo}
              onChange={handleTaskChange}
              className="mb-3 w-full rounded border px-3 py-2"
              required
            />
            <input
              type="text"
              name="title"
              placeholder="Task Title"
              value={taskForm.title}
              onChange={handleTaskChange}
              className="mb-3 w-full rounded border px-3 py-2"
              required
            />
            <textarea
              name="description"
              placeholder="Description"
              value={taskForm.description}
              onChange={handleTaskChange}
              className="mb-3 w-full rounded border px-3 py-2"
              required
            />
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsCreateTask(false)}
                className="rounded bg-gray-300 px-3 py-1"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded bg-purple-600 px-3 py-1 text-white"
              >
                Submit
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
