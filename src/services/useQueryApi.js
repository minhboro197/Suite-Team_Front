import { useQuery } from '@tanstack/react-query';
import { projectApi, teamApi,taskApi } from './api';

const loadProject = async () => {
    try {
        const response = await projectApi.getAllProject();
        return response;
    } catch (error) {
        console.error("Failed to fetch projects:", error);
    }
}

const loadTeam = async (projectId) => {
    try {
        const response = await teamApi.getAllTeam(projectId);
        return response;
    } catch (error) {
        console.error("Failed to load team", error);
    }
};

const loadTask = async (projectId, teamId) => {
    try {
        const response = await taskApi.getAllTaskFromTeam(projectId, teamId);
        return response;
    } catch (error) {
        console.error("Failed to fetch task:", error);
    }
}

export const useProject = () => {
    return useQuery({
     queryKey: ['project', 'me'],
     queryFn: () => loadProject(),
     staleTime: 0,
     refetchOnMount: 'always', // Always fetch when component loads, ignoring cache
    refetchOnWindowFocus: true // Refetch if the user clicks away to another tab and comes back
    });
}
export const useTeam = (projectId) => {
    return useQuery({
     queryKey: ['team', projectId],
     queryFn: () => loadTeam(projectId),
     enabled: projectId !== undefined,
     staleTime: 0,
    });
}
export const useTask = (projectId, teamId) => {
    return useQuery({
     queryKey: ['task', projectId + '' + teamId],
     queryFn: () => loadTask(projectId,teamId),
     staleTime: 0,
    });
}