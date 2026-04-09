import { useEffect, useState } from "react";
import CreateProjectModal from "../components/CreateProjectModel";
import { projectApi, teamApi } from "../services/api";

export default function ProjectSidePanel() {
    // State for the sidebar visibility
    const [isOpen, setIsOpen] = useState(true);

    const [activeProject, setActiveProject] = useState(
        Number(localStorage.getItem("activeProject")) || null
    );
    const setNewActiveProject = async (id) => {
        localStorage.setItem("activeProject", id);
        window.location.reload();
    }
    // State for the modal and projects data
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [projects, setProjects] = useState([]);

    const loadProject = async () => {
        try {
            const response = await projectApi.getAllProject();
            if (response.data.length) {
                setProjects(response.data);
                const id = localStorage.getItem("activeProject");
                if(id !== null){
                    return id;
                }
                localStorage.setItem("activeProject", response.data[0].id);
            return response.data[0].id;
            }
        } catch (error) {
            console.error("Failed to fetch projects:", error);
        }
    };

     const loadTeam = async (projectId) => {
        try {
            console.log(projectId);
          const response = await teamApi.getAllTeam(projectId);
          if (response.data.length) {
            localStorage.setItem("activeTeam", response.data[0].teamId);
          }
        } catch (error) {
          console.error("Failed to load team", error);
        }
      };

    useEffect(() => {
    const initialize = async () => {
        try {
            const id = await loadProject();
            await loadTeam(id);
        } catch (error) {
        console.error("Initialization error:", error);
        }
    };
    initialize();
    }, []);

    return (
        // The wrapper handles the width transition (w-64 when open, w-0 when closed)
        <div 
            className={`relative flex-shrink-0 h-[calc(100vh-73px)] bg-gray-50 transition-all duration-300 ease-in-out ${
                isOpen ? "w-64 border-r border-gray-200" : "w-0"
            }`}
        >
            {/* Inner container stays fixed width (w-64) so text doesn't scrunch up while animating. 
                It just gets hidden by the wrapper's shrinking width. */}
            <div className={`w-64 h-full overflow-hidden flex flex-col transition-opacity duration-200 ${isOpen ? "opacity-100" : "opacity-0"}`}>
                <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                    <h2 className="font-bold text-gray-700">Projects</h2>
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="p-1 rounded bg-blue-100 text-blue-600 hover:bg-blue-200 transition-colors"
                        title="New Project"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path>
                        </svg>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-1">
                    {projects.map(project => (
                        <div onClick={()=> setNewActiveProject(project.id)} className={`p-2 rounded hover:bg-gray-200 cursor-pointer text-sm font-medium text-gray-700 flex justify-between  ${
                            activeProject === project.id 
                                ? "bg-blue-100 border-l-4 border-l-blue-500"  // Active Style
                                : "hover:bg-gray-50"                           // Inactive (default) Style
                        }`}>
                            <span className="truncate pr-2">{project.name}</span>
                            {/* <span className="text-xs text-gray-500 bg-gray-200 px-2 py-0.5 rounded-full">{project.teamCount}</span> */}
                        </div>
                    ))}
                </div>
            </div>

            {/* The Floating Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`absolute top-6 z-10 flex items-center justify-center w-6 h-6 bg-white border border-gray-200 rounded-full shadow-sm text-gray-500 hover:text-blue-600 hover:bg-gray-50 transition-all duration-300 focus:outline-none ${
                    isOpen ? "-right-3" : "-right-3 translate-x-full"
                }`}
            >
                {/* SVG changes direction based on isOpen state */}
                <svg 
                    className={`w-4 h-4 transition-transform duration-300 ${isOpen ? "rotate-180" : "rotate-0"}`} 
                    fill="none" stroke="currentColor" viewBox="0 0 24 24"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
                </svg>
            </button>

            {/* Hidden Modal Component */}
            <CreateProjectModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
            />
        </div>
    );
}