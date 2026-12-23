import axios from "axios";

export const baseUrl = import.meta.env.VITE_API_URL;

const API = axios.create({
  baseURL: baseUrl,
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('atk'); // Get token from storage
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

let hasShown401Alert = false;

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !hasShown401Alert) {
      hasShown401Alert = true;
      window.alert("Session Expired logout and signin again");
    }

    return Promise.reject(error); // always pass the original AxiosError through
  }
);

export const api = {
  get: (url, config = {}) => API.get(url, config),

  post: (url, data, config = {}) => API.post(url, data, config),

  put: (url, data, config = {}) => API.put(url, data, config),

  delete: (url, config = {}) => API.delete(url, config),
};

export const chatApi = {
  getOldMessages: (teamId) => api.get("/chat", { params: { teamId: teamId }, withCredentials: true }),
  getFiles: (request) => api.post("/chat/getallfrombucket", request),

  getUnreadChatCount : (teamIds) => api.get("/read/unread-counts",{
    params: {
      teamIds: Array.isArray(teamIds) ? teamIds.join(",") : teamIds,
    },
  }),
  markAsRead: (teamId) => api.put("/read/mark", null, { params: { teamId } }),
  aiSumChat: (payload) => api.post("/chat/sumchat", payload) 
}

export const userApi = {
  getUser: () => api.get("/me")
}

export const taskApi = {
  createTask: (payload) => api.post('/tasks', payload),
  editTask: (payload) => api.put('/tasks', payload),
  getAllTask: (project_id) => api.get(`/tasks/project/${project_id}`),
  getAllTaskFromTeam: (project_id, team_id) => api.get(`/tasks/project/${project_id}/team/${team_id}`),
  genTasks : (payload) => api.post("/tasks/prompt", payload),
  pushBulkTask: (payload) => api.post("/tasks/bulk", payload)
}

export const awsApi = {
  getPresignedUpload: (file) => api.post("chat/presignedUpload", file),
  uploadToS3: (url, file) => axios.put(url, file),
  getPresignedObject: (file) => api.post("chat/getpresignedobject", { "fileName": file })
}

export const teamApi = {
  getAllTeam: (projectId) => api.get(`/team/allTeam/project/${projectId}`),
  getAllMemberForTeam: (teamId) => api.get(`/team/${teamId}/members`)
}

export const projectApi = {
  getAllProject: () => api.get("/projects/userMember"),
  bulkImportProject: (payload) => api.post("/projects/bulk-import", payload),
  bulkUpdateProject: (payload) => api.put("/projects/bulk-update", payload)
  
}
export const commentApi = {
  addComment : (payload) => api.post("/comments/task", payload),

  getAllCommentForTask: (taskId) => api.get(`/comments/task/${taskId}`),

  getLastReadForAllTask: (taskIds) => api.get("/comment-read/unread-counts", {
    params: {
      taskIds: Array.isArray(taskIds) ? taskIds.join(",") : taskIds,
    },
  }),
  markAsRead: (taskId) => api.put("/comment-read/mark", null, { params: { taskId } }),
  
};

export const signup = (user) => api.post("/signup", user);
export const signin = (user) => API.post("/signin", user, { withCredentials: true });
