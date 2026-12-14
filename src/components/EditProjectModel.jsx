import { useEffect, useState } from "react";
import { projectApi, teamApi } from "../services/api";
import EditTheme from "./EditTheme"

export default function EditProjectModal({ mode, isOpen, onClose, project, team }) {
    if (!isOpen) return null;

    const [bgEditProject, setBgEditProject] = useState(false);
    const [theme, setTheme] = useState(project.theme || null);

    const [projectName, setProjectName] = useState("");
    const [projectDescription, setProjectDescription] = useState("");
    const [teams, setTeams] = useState([
        { id: `temp_${Date.now()}`, name: "", members: [] }
    ]);

    // --- State Update Handlers ---

    // const getTeamMembers = async (team) =>{

    // }

    // Populate state when modal opens with existing data
    useEffect(() => {
        if (isOpen) {
            //console.log(project);
            if (project) {
                setProjectName(project.name || "");
                setProjectDescription(project.description || "");
            } else {
                setProjectName("");
                setProjectDescription("");
            }
            loadTeamsAndMembers();
        }

    }, [isOpen, project, team]);

    const loadTeamsAndMembers = async () => {
        let teams = null;
        // Determine where the teams are coming from
        if (project) {
            try {
                teams = await teamApi.getAllTeam(project.id);
                teams = teams.data;
            } catch (error) {
                console.error("Error get teams:", error);
            }

        }
        if (teams && teams.length > 0) {
            try {
                // Fetch members for all teams concurrently
                const teamsWithFetchedMembers = await Promise.all(
                    teams.map(async (t) => {
                        const targetTeamId = t.teamId;
                        let membersData = [];

                        try {
                            
                            const response = await teamApi.getAllMemberForTeam(targetTeamId);
                            //console.log(response.data);
                            
                            membersData = response.data || [];
                        } catch (error) {
                            console.error(`Failed to fetch members for team ${targetTeamId}`, error);
                        }

                        return {
                            id: targetTeamId,
                            name: t.teamName || "",
                            // Map the fetched members to the format your form uses
                            members: membersData.map(m => ({
                                id: m.userId,
                                email: m.email || "",
                                role: m.roleInTeam || "Dev", // Default role if null
                            }))
                        };
                    })
                );

                // Update state with fully populated teams & members
                setTeams(teamsWithFetchedMembers);

            } catch (error) {
                console.error("Error processing teams:", error);
            }
        } else {
            // Reset to default empty team if no data is provided
            setTeams([{ id: `temp_${Date.now()}`, name: "", members: [] }]);
        }
    }

    const handleAddTeam = () => {
        setTeams([...teams, { id: `temp_${Date.now()}`, name: "", members: [] }]);
    };

    // New: Remove Team
    const handleRemoveTeam = (teamId) => {
        setTeams(teams.filter(team => team.id !== teamId));
    };

    const handleAddMember = (teamId) => {
        setTeams(teams.map(team =>
            team.id === teamId
                ? { ...team, members: [...team.members, { id: `temp_${Date.now()}`, email: "", role: "Developer" }] }
                : team
        ));
    };

    // New: Remove Member
    const handleRemoveMember = (teamId, memberId) => {
        setTeams(teams.map(team => {
            if (team.id !== teamId) return team;
            return {
                ...team,
                members: team.members.filter(member => member.id !== memberId)
            };
        }));
    };

    const handleUpdateMember = (teamId, memberId, field, value) => {
        setTeams(teams.map(team => {
            if (team.id !== teamId) return team;
            return {
                ...team,
                members: team.members.map(member =>
                    member.id === memberId ? { ...member, [field]: value } : member
                )
            };
        }));
    };
    const handleSaveBackground = (projectId, selectedTheme) =>{
        setTheme(selectedTheme);
    }

    const handleSubmit = (e) => {
        e.preventDefault();
        const payload = {
            id: project.id,
            theme: theme,
            name: projectName,
            description: projectDescription,
            email: localStorage.getItem("email"),
            teams: teams.map(({ id, members, ...teamRest }) => ({
                ...(String(id).startsWith("temp_") ? {} : { id }),
                ...teamRest,
                members: members.map(({ id, ...memberRest }) => ({
                    ...(String(id).startsWith("temp_") ? {} : { id }),
                    ...memberRest
                }))
            }))
        };
        //console.log(payload);
        projectApi.bulkUpdateProject(payload);
        setProjectName("");
        setTeams([{ id: `temp_${Date.now()}`, name: "", members: [] }]);
        onClose();
        window.location.reload();
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
                <div className="flex justify-between items-center border-b pb-3 mb-4">
                    <h2 className="text-xl font-bold text-gray-800">Create New Project</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-red-500 font-bold">&times;</button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="p-2 rounded ring-1 ring-blue-500" style={{ backgroundImage: `url(${'../bg/'+theme+'.jpg'})` }}>
                        <button onClick={(e)=>{ e.preventDefault(); setBgEditProject(true)}}  className=" block text-sm bg-blue-50 text-blue-600 px-3 py-1 rounded hover:bg-blue-100">Change BackGround</button>
                    </div>

                    {/* Project Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Project Name</label>
                        <input
                            type="text" required
                            value={projectName}
                            onChange={(e) => setProjectName(e.target.value)}
                            className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., Q3 Marketing Campaign"
                        />
                    </div>

                    {/* Project Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <textarea value={projectDescription} onChange={(e) => setProjectDescription(e.target.value)} class="h-35 w-full p-4 border rounded" placeholder="Enter your message here..."></textarea>
                    </div>
                    <small>ⓘ Don't forget adding yourself to the team</small>
                    {/* Teams Section */}
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-gray-700">Teams</h3>
                            <button type="button" onClick={handleAddTeam} className="text-sm bg-blue-50 text-blue-600 px-3 py-1 rounded hover:bg-blue-100">
                                + Add Team
                            </button>
                        </div>

                        {teams.map((team, teamIndex) => (
                            <div key={team.id} className="relative p-2 pt-4 border border-gray-200 rounded-lg bg-gray-50">
                                {/* Remove Team Button */}
                                <button
                                    type="button"
                                    onClick={() => handleRemoveTeam(team.id)}
                                    className="absolute top-1 right-2 text-gray-400 hover:text-red-500 text-xs text-sm bg-red-100 text-blue-600 px-3 py-1 rounded"
                                >
                                    Remove Team
                                </button>

                                <input
                                    type="text" required
                                    placeholder={`Team ${teamIndex + 1} Name (e.g., Frontend)`}
                                    value={team.name}
                                    onChange={(e) => setTeams(teams.map(t => t.id === team.id ? { ...t, name: e.target.value } : t))}
                                    className="w-full border border-gray-300 rounded-md p-2 mb-3 pr-20 mt-5"
                                />

                                {/* Members List */}
                                <div className="pl-4 border-l-2 border-blue-200 space-y-2">
                                    <div className="flex justify-between items-center">
                                        <h4 className="text-sm font-medium text-gray-600">Members</h4>
                                        <button type="button" onClick={() => handleAddMember(team.id)} className="text-xs text-blue-600 hover:underline">
                                            + Add Member
                                        </button>
                                    </div>

                                    {team.members.map(member => (
                                        <div key={member.id} className="flex gap-2 items-center">
                                            <input
                                                type="text" required placeholder="Name"
                                                value={member.email}
                                                onChange={(e) => handleUpdateMember(team.id, member.id, 'email', e.target.value)}
                                                className="flex-1 border rounded p-1 text-sm"
                                            />
                                            <select
                                                value={member.role}
                                                onChange={(e) => handleUpdateMember(team.id, member.id, 'role', e.target.value)}
                                                className="border rounded p-1 text-sm"
                                            >
                                                <option value="Manager">Manager</option>
                                                <option value="Developer">Developer</option>
                                                <option value="Designer">Designer</option>
                                            </select>
                                            {/* Remove Member Button */}
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveMember(team.id, member.id)}
                                                className="text-gray-400 hover:text-red-500 px-1"
                                            >
                                                &times;
                                            </button>
                                        </div>
                                    ))}
                                    {team.members.length === 0 && <p className="text-xs text-gray-400 italic">No members added yet.</p>}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Form Actions */}
                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Edit Project</button>
                    </div>
                </form>
            </div>

            {/* Render the Background Editor Modal when a project is selected */}
            {bgEditProject && (
                <EditTheme
                    project={project}
                    onClose={() => setBgEditProject(null)}
                    onSave={handleSaveBackground}
                />
            )}

        </div>
    );
}