import React, { useEffect, useState } from 'react';
import { commentApi, taskApi, teamApi } from '../services/api';
import CommentModel from './CommentModel';

const TaskForm = ({ stompClient,data, type, closeTaskForm }) => {
  // 1. Initial State
  const [formData, setFormData] = useState({
    project_id: localStorage.getItem("activeProject"),
    team_id: localStorage.getItem("activeTeam"),
    taskId: data.id?.toString(),
    assigned_to: data.assignedToEmail,
    title: data.title,
    description: data.description,
    taskStatus: data.taskStatus,
    taskPriority: data.taskPriority,
    startTime: data.startTime,
    endTime: data.endTime
  });

  const [teamMember, setTeamMember] = useState(null);

  const getTeamMember = async () => {
    const response = await teamApi.getAllMemberForTeam(localStorage.getItem("activeTeam"))
    setTeamMember(response.data);
    //console.log(response.data)
  }
  const markAsRead = async (taskId) =>{
    await commentApi.markAsRead(taskId);
  }

  useEffect(() => {
    //console.log(data);
    //console.log(type);
    if (type === 'edit') {
      markAsRead(formData.taskId);
    }
    
    getTeamMember();
  }, [])

  // 2. Handle Input Changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // 3. Handle Form Submission
  const handleSubmit = async (e) => {
    //console.log("Sending Payload:", formData);
    e.preventDefault();
    if (type === 'create') {
      const response = await taskApi.createTask(formData);
      //console.log(response);
    } else if (type === 'edit') {
      const response = await taskApi.editTask(formData);
      //console.log(response);
    }
    window.location.reload();
  };


  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-500/50" onClick={closeTaskForm}>
      <form onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        className="w-full max-w-lg bg-white p-8 rounded-lg shadow-md max-h-[95vh] overflow-y-auto"
      >
        <div className='relative flex items-center justify-center w-full pb-4'>
          {type == 'edit' && (
            <h2 className="text-2xl font-bold text-gray-800 border-b">
              Edit Task
            </h2>
          )}
          {type == 'create' && (
            <h2 className="text-2xl font-bold text-gray-800 border-b">
              Create Task
            </h2>
          )}
          <span onClick={closeTaskForm} className="cursor-pointer absolute right-0">
            <i className="fa-solid fa-xmark text-gray-500 hover:text-red-500"></i>
          </span>
        </div>

        {/* Title Input */}
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="title">
            Task Title
          </label>
          <input
            type="text"
            name="title"
            id="title"
            value={formData.title}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter task title"
          />
        </div>


        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="assigned_to">
            Assigned teammate
          </label>
          <select
            name="assigned_to"
            id="assigned_to"
            value={formData.assigned_to}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {teamMember?.map((t) => (
              <option key={t.email} value={t.email}>
                {`${t.email}-(${t.roleInTeam})`}
              </option>
            ))}
          </select>
        </div>

        {/* Description Textarea */}
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="description">
            Description
          </label>
          <textarea
            name="description"
            id="description"
            value={formData.description}
            onChange={handleChange}
            rows="3"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Task details..."
          ></textarea>
        </div>

        {/* Grid for Enums (Status & Priority) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">

          {/* Status Enum */}
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="taskStatus">
              Status
            </label>
            <select
              name="taskStatus"
              id="taskStatus"
              value={formData.taskStatus}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          {/* Priority Enum */}
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="taskPriority">
              Priority
            </label>
            <select
              name="taskPriority"
              id="taskPriority"
              value={formData.taskPriority}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </div>
        </div>

        {/* Grid for Dates */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">

          {/* Start Time */}
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="startTime">
              Start Date
            </label>
            <input
              type="date"
              name="startTime"
              id="startTime"
              value={formData.startTime}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* End Time */}
          <div>
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="endTime">
              End Date
            </label>
            <input
              type="date"
              name="endTime"
              id="endTime"
              value={formData.endTime}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      {type == 'edit' && (
          <CommentModel stompClient={stompClient} taskId={data.id?.toString()} projectId={formData.project_id}></CommentModel>
      )}

        <button
          type="submit"
          className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded hover:bg-blue-700 transition duration-200"
        >
          Submit Task
        </button>

      </form>
    </div>
  );
};

export default TaskForm;