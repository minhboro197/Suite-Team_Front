import React, { useEffect, useState } from 'react';
import { chatApi } from '../services/api';

// 1. Mock Data: Represents the files in your drive
const MOCK_FILES = [
    { id: 1, name: 'Q4 Financial Report.pdf', type: 'document', size: '2.4 MB', modified: 'Oct 24, 2023' },
    { id: 2, name: 'Design Assets', type: 'folder', size: '--', modified: 'Oct 20, 2023' },
    { id: 3, name: 'Employee Roster.xlsx', type: 'spreadsheet', size: '1.1 MB', modified: 'Oct 15, 2023' },
    { id: 4, name: 'Hero Image.png', type: 'image', size: '850 KB', modified: 'Oct 10, 2023' },
    { id: 5, name: 'Project Proposal.docx', type: 'document', size: '1.8 MB', modified: 'Oct 05, 2023' },
    { id: 6, name: 'Marketing Videos', type: 'folder', size: '--', modified: 'Sep 28, 2023' },
];

export default function FileStorage() {
    // State for search input and the current view mode ('grid' or 'list')
    const [searchQuery, setSearchQuery] = useState('');
    const [viewMode, setViewMode] = useState('grid');
    const [files, setFiles] = useState([]);
    // Filter files based on the search query
    const filteredFiles = files.filter((file) =>
        file.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const getFile = async () =>{
        const response = await chatApi.getFiles({directory: localStorage.getItem("activeProject")+"/"+localStorage.getItem("activeTeam")});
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
    }, []);

    // Helper function to render different icons based on file type
    const getFileIcon = (type) => {
        switch (type) {
            case 'folder':
                return (
                    <svg className="w-8 h-8 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M2 6a2 2 0 012-2h4l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
                    </svg>
                );
            case 'image':
                return (
                    <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                );
            case 'spreadsheet':
                return (
                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                );
            default: // Document
                return (
                    <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                );
        }
    };

    return (
        <div className="max-w-6xl mx-auto p-6 bg-white min-h-screen text-gray-800">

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
                        <div
                            key={file.id}
                            className="group border border-gray-200 rounded-lg p-4 flex flex-col items-center justify-center text-center hover:bg-gray-50 hover:shadow-sm cursor-pointer transition-all"
                        >
                            <div className="mb-3">{getFileIcon("image")}</div>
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
                                <tr key={file.id} className="hover:bg-gray-50 cursor-pointer transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0 h-8 w-8 flex items-center justify-center">
                                                {getFileIcon("image")}
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900">{file.name}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden sm:table-cell">
                                        {file.modified}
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