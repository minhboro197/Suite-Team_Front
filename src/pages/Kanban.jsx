import React from "react";
import { useState, useEffect } from "react";
import ChatBox from "./ChatBox";
import { baseUrl, commentApi, projectApi, taskApi, teamApi } from "../services/api";
import SockJS from "sockjs-client/dist/sockjs";
import { Client } from "@stomp/stompjs"
import FileUpload from "./FileUpload";
import TaskForm from "../components/TaskForm";
import { useProject, useTeam, useTask } from "../services/useQueryApi";
import PromptForm from "../components/PromptForm";
import PromptModal from "../components/PromptForm";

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
        <div className="flex items-center">
            <div className="flex items-center space-x-3 bg-gray-500/60 rounded-lg w-fit p-2 m-2">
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

    );
};

export default function Kanban({taskData}) {
    const [teams, setTeams] = useState([]);
    const [openAiTask, setOpenAiTask] = useState(false);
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

    // const getTaskCommentCount = async = () =>{
    //     commentApi.getLastReadForAllTask()
    // }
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
    // const handleChildTaskData = (data) => {
    //     console.log(data);
    // }

    return (
        <div
            className="h-screen w-full">
            <div className=" z-0">
                {/* 5. Pass state and handler as props to TeamChoice */}
                <div className="flex">
                    <TeamChoice
                        teams={team?.data}
                        activeTeam={activeTeam}
                        teamLoading={teamLoading}
                        onTeamChange={handleTeamSelection}
                    />
                    <div onClick={() => setOpenAiTask(true)} className="group inline-flex items-center gap-1.5 bg-blue-500/55 hover:bg-blue-500/95 text-red-300 dark:text-red-300 hover:text-blue-800 dark:hover:text-blue-200 border border-blue-500/30 hover:border-blue-500/60 rounded-full px-3 py-2 m-2 text-xs font-medium tracking-wide shadow-sm hover:shadow-md hover:shadow-blue-500/15 backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 cursor-pointer select-none">
                        ✦ Ai Task
                    </div>
                </div>
                <PromptModal isOpen={openAiTask} onClose={() => setOpenAiTask(false)} projectId ={activeProject} teamId ={activeTeam}></PromptModal>
                {/* 5. Pass the IDs down so the Board can fetch the right tasks */}
                <Board activeProject={activeProject} activeTeam={activeTeam} taskData={taskData}/>
                <ChatBox />
            </div>
        </div>
    );
};

const Board = ({ activeProject, activeTeam, taskData }) => {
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
            taskData(task.data);
        }
    }, [task?.data]);

    useEffect(() => {
        if (!activeProject) return;

        const client = new Client({
            webSocketFactory: () => new SockJS(baseUrl + '/ws'),
            reconnectDelay: 5000,
            connectHeaders: {
                Authorization: `Bearer ${localStorage.getItem('atk')}`,
            },
            onConnect: () => {
                setConnected(true);
                client.subscribe(`/topic/${activeProject}/task`, () => {
                    refetch();
                });
            },
            onWebSocketClose: () => setConnected(false),
        });

        client.activate();
        setStompClient(client);

        return () => {
            client.deactivate(); // closes the socket and removes the subscription
        };
    }, [activeProject]);

    useEffect(() => {
        const initialize = async () => {
            try {
                if (tasks) {
                    setCard(tasks);
                    //console.log(tasks)
                }

                //connect();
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
            refetch={refetch}
        />

        <Column
            title="In Progress"
            column="IN_PROGRESS"
            headingColor="bg-blue-500"
            cards={cards}
            setCard={setCard}
            stompClient={stompClient}
            activeProject={activeProject}
            refetch={refetch}
        />

        <Column
            title="Completed"
            column="COMPLETED"
            headingColor="bg-green-500"
            cards={cards}
            setCard={setCard}
            stompClient={stompClient}
            activeProject={activeProject}
            refetch={refetch}
        />

        <Column
            title="Cancelled"
            column="CANCELLED"
            headingColor="bg-red-500"
            cards={cards}
            setCard={setCard}
            stompClient={stompClient}
            activeProject={activeProject}
            refetch={refetch}
        />
    </div>
}

const Column = ({ title, headingColor, column, cards, setCard, stompClient, activeProject, refetch }) => {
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
            body: JSON.stringify({ project_id: activeProject, task_id: cardId, task_status: column })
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
                <TaskForm data={defaultTaskData(column)} type={'create'} closeTaskForm={() => { setOpenCreateTask(false); refetch() }} />
            )}
            {openEditTask && (
                <TaskForm stompClient={stompClient} data={editingCard} type={'edit'} closeTaskForm={() => { setOpenEditTask(false); refetch() }} />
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

const Card = ({ title, id, taskStatus, assignedToEmail, description, taskPriority, unreadCount, startTime, endTime, handleDragStart, handleCardEdit }) => {
    return <>
        <div draggable="true"
            onClick={() => handleCardEdit({ title, id, taskStatus, assignedToEmail, description, taskPriority, startTime, endTime })}
            onDragStart={(e) => handleDragStart(e, { id, title, taskStatus })}
            className="relative cursor-grab active:cursor-grabbing bg-neutral-100 m-2 p-2 rounded">
            {unreadCount > 0 && (
                <span
                    key={unreadCount}
                    className="absolute -top-2 -right-2 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1.5 text-xs font-bold text-white shadow-sm animate-[bounce_0.5s_ease-in-out_1]"
                >
                    {/* One-shot ripple ring on change */}
                    <span className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75 animate-[ping_0.6s_ease-out_1]" />
                    <span className="relative">
                        {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                </span>
            )}
            <p className="text-sm">{title}</p>
        </div>
    </>
};