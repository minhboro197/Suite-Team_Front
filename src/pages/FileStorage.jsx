import React, { useEffect, useState } from 'react';
import { chatApi } from '../services/api';
import { getFileCategory } from '../utils/fileHelpers';
import ChatBox from './ChatBox';
import { useProject, useTeam, useTask } from "../services/useQueryApi";
import { awsApi } from '../services/api';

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

export default function FileStorage() {
    // State for search input and the current view mode ('grid' or 'list')
    const [searchQuery, setSearchQuery] = useState('');
    const [viewMode, setViewMode] = useState('grid');
    const [files, setFiles] = useState([]);
    // Filter files based on the search query

    const handleGetFile = async (data) => {
        const activeProject = localStorage.getItem("activeProject");
        const activeTeam = localStorage.getItem("activeTeam");
        const response = await awsApi.getPresignedObject(activeProject + "/" + activeTeam + "/" + data);
        //console.log(response);
        window.open(response.data);
    }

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



    const filteredFiles = files.filter((file) =>
        file.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const getFile = async () => {
        const response = await chatApi.getFiles({ directory: activeProject + "/" + activeTeam });
        setFiles(response.data)
    }

    useEffect(() => {
        const initialize = async () => {
            try {
                getFile();
            } catch (error) {
                console.error("Initialization error:", error);
            }
        };
        initialize();
    }, [activeTeam]);

    // Helper function to render different icons based on file type
    const getFileIcon = (type) => {
        switch (type) {
            case 'image':
                return <i className="fa-regular fa-file-image text-3xl text-blue-500"></i>;

            case 'document':
                return <i className="fa-regular fa-file-lines text-3xl text-blue-700"></i>;

            case 'compressed':
                return <i className="fa-regular fa-file-zipper text-3xl text-yellow-500"></i>;

            case 'video':
                return <i className="fa-regular fa-file-video text-3xl text-red-500"></i>;

            case 'audio':
                return <i className="fa-regular fa-file-audio text-3xl text-purple-500"></i>;

            case 'code':
                return <i className="fa-regular fa-file-code text-3xl text-gray-800"></i>;

            default:
                // A generic blank file icon for anything else
                return <i className="fa-regular fa-file text-3xl text-gray-400"></i>;
        }
    };

    const handleTeamSelection = (newTeamId) => {
        setActiveTeam(newTeamId);
        localStorage.setItem("activeTeam", newTeamId.toString());
    };

    return (
        <div className="max-w-6xl mx-auto p-6 bg-white min-h-screen text-gray-800">
            <TeamChoice
                teams={team?.data}
                activeTeam={activeTeam}
                teamLoading={teamLoading}
                onTeamChange={handleTeamSelection}
            />
            <ChatBox></ChatBox>
            {/* Header Controls: Search & View Toggles */}
            <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
                <h1 className="text-2xl font-semibold text-gray-700 w-full sm:w-auto">My Drive</h1>

                {/* Search Box */}
                <div className="relative w-full sm:w-96">
                    <input
                        type="text"
                        placeholder="Search in Drive"
                        className="w-full pl-10 pr-4 py-2 bg-gray-100 border-transparent rounded-full focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <svg className="w-5 h-5 text-gray-500 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>

                {/* View Toggle Buttons */}
                <div className="flex bg-gray-100 rounded-lg p-1">
                    <button
                        onClick={() => setViewMode('list')}
                        className={`p-2 rounded-md transition-colors ${viewMode === 'list' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                        title="List View"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                        </svg>
                    </button>
                    <button
                        onClick={() => setViewMode('grid')}
                        className={`p-2 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                        title="Grid View"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Conditional Rendering based on viewMode */}
            {filteredFiles.length === 0 ? (
                <div className="text-center py-20 text-gray-500">No files found matching "{searchQuery}"</div>
            ) : viewMode === 'grid' ? (

                /* === GRID VIEW === */
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {filteredFiles.map((file) => (
                        <div onClick={()=> handleGetFile(file.name)}
                            key={file.id}
                            className="group border border-gray-200 rounded-lg p-4 flex flex-col items-center justify-center text-center hover:bg-gray-50 hover:shadow-sm cursor-pointer transition-all"
                        >
                            <div className="mb-3">{getFileIcon(getFileCategory(file.name))}</div>
                            <p className="text-sm font-medium text-gray-700 truncate w-full" title={file.name}>
                                {file.name}
                            </p>
                        </div>
                    ))}
                </div>

            ) : (

                /* === LIST VIEW === */
                <div className="overflow-hidden border border-gray-200 rounded-lg">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">Last Modified</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">File Size</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredFiles.map((file) => (
                                <tr onClick={()=> handleGetFile(file.name)} key={file.id} className="hover:bg-gray-50 cursor-pointer transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0 h-8 w-8 flex items-center justify-center">
                                                {getFileIcon(getFileCategory(file.name))}
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900">{file.name}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden sm:table-cell">
                                        {file.date.split('T')[0]}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden sm:table-cell">
                                        {file.size}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

        </div>
    );
}