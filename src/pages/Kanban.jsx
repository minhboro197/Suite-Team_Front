import React from "react";
import { useState, useEffect } from "react";
import ChatBox from "./ChatBox";
import { baseUrl, projectApi, taskApi, teamApi } from "../services/api";
import SockJS from "sockjs-client/dist/sockjs";
import { Client } from "@stomp/stompjs"
import FileUpload from "./FileUpload";
import TaskForm from "../components/TaskForm";
import { useProject, useTeam, useTask } from "../services/useQueryApi";

const defaultTaskData = (task_status) => {
    return {
        assignedToEmail: localStorage.getItem("email"),
        title: "",
        description: "",
        taskStatus: task_status,
        taskPriority: "LOW",
        startTime: "",
        endTime: ""
    };
};

const TeamChoice = ({ teams, activeTeam, teamLoading, onTeamChange }) => {

    const handleTeamChange = (e) => {
        const selectedId = Number(e.target.value);
        onTeamChange(selectedId); // Tell the parent component about the change
    };

    return (
        <div className="bg-gray-500/60 rounded-lg w-fit p-2 m-2">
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

export default function Kanban() {
    const [teams, setTeams] = useState([]);

    // 1. Project Initialization
    const { data: project, isLoading: projectLoading } = useProject();
    const projectId = project?.data?.[0]?.id;

    const [activeProject, setActiveProject] = useState(() => {
        const savedProject = localStorage.getItem("activeProject");
        return savedProject !== null ? Number(savedProject) : undefined;
    });

    useEffect(() => {
        if (!activeProject && projectId) setActiveProject(projectId);
    }, [projectId, activeProject]);

    // 2. Team Initialization (Reacts to activeProject)
    const { data: team, isLoading: teamLoading } = useTeam(activeProject);
    const teamId = team?.data?.[0]?.teamId;

    const [activeTeam, setActiveTeam] = useState(() => {
        const savedTeam = localStorage.getItem("activeTeam");
        return savedTeam !== null ? Number(savedTeam) : undefined;
    });

    useEffect(() => {
        if (!team?.data) return;
        const isValidTeam = team.data.some((t) => t.teamId === activeTeam);
        if (!isValidTeam && teamId) {
            setActiveTeam(teamId);
        }
    }, [team?.data, teamId, activeTeam]);


    // 3. Dropdown
    const handleTeamSelection = (newTeamId) => {
        setActiveTeam(newTeamId);
        localStorage.setItem("activeTeam", newTeamId.toString());
    };

    return (
        <div
            className="h-screen w-full">
            <div className=" z-0">
                {/* 5. Pass state and handler as props to TeamChoice */}
                <TeamChoice
                    teams={team?.data}
                    activeTeam={activeTeam}
                    teamLoading={teamLoading}
                    onTeamChange={handleTeamSelection}
                />

                {/* 5. Pass the IDs down so the Board can fetch the right tasks */}
                <Board activeProject={activeProject} activeTeam={activeTeam} />
                <ChatBox />
            </div>
        </div>
    );
};

const Board = ({ activeProject, activeTeam }) => {
    const [cards, setCard] = useState([]);
    const [stompClient, setStompClient] = useState(null);
    const [connected, setConnected] = useState(false);
    const [teams, setTeam] = useState(null);

    // 1. Fetch Project
    const { data: project, isLoading: projectLoading } = useProject();
    const projectId = project?.data?.[0]?.id;

    // const [activeProject, setActiveProject] = useState(() => {
    //     const saved = localStorage.getItem("activeProject");
    //     return saved !== null ? Number(saved) : undefined; 
    // });


    useEffect(() => {
        if (!activeProject && projectId) {
            setActiveProject(projectId);
        }
    }, [projectId, activeProject]);

    const { data: team, isLoading: teamLoading } = useTeam(activeProject);
    const teamId = team?.data?.[0]?.teamId;

    // const [activeTeam, setActiveTeam] = useState(() => {
    //     const saved = localStorage.getItem("activeTeam");
    //     return saved !== null ? Number(saved) : undefined;
    // });

    // Validate and update activeTeam whenever team data changes
    useEffect(() => {
        // Wait until we actually have team data for the activeProject
        if (!team?.data) return;

        // Check if the current activeTeam exists in this new list
        const isValidTeam = team.data.some((t) => t.teamId === activeTeam);

        // If the old team doesn't belong to this project (or is undefined), reset it
        if (!isValidTeam && teamId) {
            //setActiveTeam(teamId);
            localStorage.setItem("activeTeam", teamId.toString()); // Optional: save the auto-correction
        }
    }, [team?.data, teamId, activeTeam]);

    // 7. Fetch Tasks (reacts automatically to both IDs)
    const { data: task, isLoading: taskLoading, refetch } = useTask(activeProject, activeTeam);
    const [tasks, setTasks] = useState([]);

    useEffect(() => {
        if (task?.data) {
            //console.log(task.data);
            setTasks(task.data);
        }
    }, [task?.data]);

    const connect = () => {
        const stompHeaders = {
            'Authorization': `Bearer ${localStorage.getItem('atk')}`,
        };
        const socket = new SockJS(baseUrl + '/ws');
        const client = new Client({
            webSocketFactory: () => socket,
            reconnectDelay: 5000,
            connectHeaders: stompHeaders,
        });

        client.onConnect = () => {
            setConnected(true);
            //console.log(activeProject)
            // console.log(activeTeam)
            client.subscribe("/topic/" + activeProject + "/task", (msg) => {
                //const payload = JSON.parse(msg.body);
                //setTasks((prev) => [...prev,payload]); // new prev with new payload
                //console.log(msg);
                refetch();
            })
        }
        client.activate();
        setStompClient(client);
    }

    useEffect(() => {
        const initialize = async () => {
            try {
                if (tasks) {
                    setCard(tasks);
                    //console.log(tasks)
                }

                connect();
            } catch (error) {
                console.error("Initialization error:", error);
            }
        };

        initialize();
    }, [tasks]);

    return <div className="flex h-full w-full bg-gray-500/60 pb-20 rounded-lg">
        <Column
            title="Pending"
            column="PENDING"
            headingColor="bg-yellow-500"
            cards={cards}
            setCard={setCard}
            stompClient={stompClient}
            activeProject={activeProject}
        />

        <Column
            title="In Progress"
            column="IN_PROGRESS"
            headingColor="bg-blue-500"
            cards={cards}
            setCard={setCard}
            stompClient={stompClient}
            activeProject={activeProject}
        />

        <Column
            title="Completed"
            column="COMPLETED"
            headingColor="bg-green-500"
            cards={cards}
            setCard={setCard}
            stompClient={stompClient}
            activeProject={activeProject}
        />

        <Column
            title="Cancelled"
            column="CANCELLED"
            headingColor="bg-red-500"
            cards={cards}
            setCard={setCard}
            stompClient={stompClient}
            activeProject={activeProject}
        />
    </div>
}

const Column = ({ title, headingColor, column, cards, setCard, stompClient, activeProject }) => {
    const [sortByUrgency, setSortByUrgency] = useState(true);

    const [editingCard, setEditingCard] = useState(null);

    const [openCreateTask, setOpenCreateTask] = useState(false);
    const [openEditTask, setOpenEditTask] = useState(false);

    const [active, setActive] = useState(false);

    const now = new Date().getTime();

    const handleCardEdit = (card) => {
        //console.log(card);
        setEditingCard(
            {
                id: card.id,
                assignedToEmail: card.assignedToEmail,
                title: card.title,
                description: card.description,
                taskStatus: card.taskStatus,
                taskPriority: card.taskPriority,
                startTime: card.startTime,
                endTime: card.endTime
            });
        setOpenEditTask(true);
        //console.log(editingCard);
    }

    const handleDragStart = (e, card) => {
        e.dataTransfer.setData("cardId", card.id);
    }

    const handleDragOver = (e) => {
        e.preventDefault();
        setActive(true);
    }

    const handleDragLeave = (e) => {
        setActive(false);
    }

    const handleOnDrop = (e) => {
        setActive(false);

        const cardId = Number(e.dataTransfer.getData("cardId"));
        //console.log(cardId)
        stompClient.publish({
            destination: "/app/task.StatusUpdate",
            body: JSON.stringify({ project_id: activeProject ,task_id: cardId, task_status: column })
        })

        setCard((prevCards) =>
            prevCards.map((card) =>
                card.id === cardId ? { ...card, taskStatus: column } : card
            )
        );
    }

    const filteredCards = cards.filter((c) => c.taskStatus === column);

    const sortedCards = sortByUrgency
        ? [...filteredCards].sort((a, b) => {

            const timeA = new Date(a.endTime).getTime();
            const timeB = new Date(b.endTime).getTime();

            const distanceA = Math.abs(timeA - now);
            const distanceB = Math.abs(timeB - now);

            return distanceA - distanceB;
        })
        : filteredCards; // Else normal

    // Group the filtered cards by assignedToEmail
    const groupedCards = sortedCards.reduce((acc, card) => {
        // Fallback to 'Unassigned' if there is no email
        const email = card.assignedToEmail || 'Unassigned';

        if (!acc[email]) {
            acc[email] = [];
        }
        acc[email].push(card);

        return acc;
    }, {});

    return (

        <div
            className="w-100 m-1">
            <label className="flex items-center gap-1 text-xs text-black cursor-pointer w-fit ">
                <input
                    type="checkbox"
                    checked={sortByUrgency}
                    onChange={(e) => setSortByUrgency(e.target.checked)}
                    className="rounded border-gray-300 text-purple-600 focus:ring-purple-500 cursor-pointer"
                />
                Sort by deadline
            </label>
            {openCreateTask && (
                <TaskForm data={defaultTaskData(column)} type={'create'} closeTaskForm={() => setOpenCreateTask(false)} />
            )}
            {openEditTask && (
                <TaskForm data={editingCard} type={'edit'} closeTaskForm={() => setOpenEditTask(false)} />
            )}
            <div className={`mb-3 flex items-center justify-between p-3 rounded-lg shadow-sm ${headingColor}`}>

                <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
                        {title}
                    </h3>
                    <span className="flex items-center justify-center px-2 py-0.5 bg-gray-900/10 text-gray-700 rounded-full text-xs font-medium">
                        {filteredCards.length}
                    </span>
                </div>


                <button
                    onClick={() => setOpenCreateTask(true)}
                    className="flex items-center justify-center w-7 h-7 rounded-md bg-purple-500 text-white hover:bg-purple-600 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-1"
                    aria-label="Add card"
                >
                    +
                </button>
            </div>


            <div onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleOnDrop}
                className={`h-full w-full rounded transition-colors pt-2 pb-4 ${active ? "bg-neutral-800" : "bg-gray-400/90"}`}>

                {Object.entries(groupedCards).map(([email, cardsInGroup]) => (
                    <div key={email} className="mb-3">
                        {/* Group Header (Email Label) */}
                        <div className="px-2 mb-1">
                            <span className="text-xs font-semibold text-gray-700 bg-white/50 px-2 py-1 rounded-md">
                                {email}
                            </span>
                        </div>

                        {/* Cards inside this group */}
                        {cardsInGroup.map((c) => (
                            <Card
                                key={c.id}
                                {...c}
                                handleDragStart={handleDragStart}
                                handleCardEdit={handleCardEdit}
                            />
                        ))}
                    </div>
                ))}

            </div>
        </div>
    );
};

const Card = ({ title, id, taskStatus, assignedToEmail, description, taskPriority, startTime, endTime, handleDragStart, handleCardEdit }) => {
    return <>
        <div draggable="true"
            onClick={() => handleCardEdit({ title, id, taskStatus, assignedToEmail, description, taskPriority, startTime, endTime })}
            onDragStart={(e) => handleDragStart(e, { id, title, taskStatus })}
            className="cursor-grab active:cursor-grabbing bg-neutral-100 m-2 p-2 rounded">
            <p className="text-sm">{title}</p>
        </div>
    </>
};