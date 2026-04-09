import React from "react";
import { useState, useEffect } from "react";
import ChatBox from "./ChatBox";
import { baseUrl, projectApi, taskApi, teamApi } from "../services/api";
import SockJS from "sockjs-client/dist/sockjs";
import { Client } from "@stomp/stompjs"
import FileUpload from "./FileUpload";
import TaskForm from "../components/TaskForm";

const defaultTaskData = (task_status) => {
    return {
        assignedToId: "",
        title: "",
        description: "",
        taskStatus: task_status,
        taskPriority: "",
        startTime: "",
        endTime: ""
    };
};

export default function Kanban() {
    const [teams, setTeams] = useState([]);
    return <>
        <div className="h-screen w-full">
            <div className="z-0">
                <div className="flex items-center space-x-3">
                    <span className="text-xs font-bold uppercase tracking-wider">
                        Current Team:
                    </span>
                    <select
                        name="teams"
                        id="teams"
                        // onChange={handleChange}
                        // Changed from w-full to a fixed width (w-48) so it doesn't stretch 
                        className="w-48 px-3 py-2 bg-slate-50 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-white focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors cursor-pointer shadow-sm"
                    >
                        {/* Note: I changed your values from task statuses to team IDs */}
                        <option value="1">Team 1</option>
                        <option value="2">Team 2</option>
                        <option value="3">Team 3</option>
                        <option value="4">Team 4</option>
                    </select>
                </div>
                <Board></Board>
                <ChatBox></ChatBox>
            </div>
        </div>
    </>
};

const Board = () => {
    const [cards, setCard] = useState([]);
    const [stompClient, setStompClient] = useState(null);
    const [connected, setConnected] = useState(false);

    const [activeProject, setActiveProject] = useState(
        Number(localStorage.getItem("activeProject")) || null
    );
    const [activeTeam, setActiveTeam] = useState(
        Number(localStorage.getItem("activeTeam")) || null
    )

    const loadProject = async () => {
        try {
            const response = await projectApi.getAllProject();
            if (response.data.length) {
                localStorage.setItem("activeProject", response.data[0].id);
                return response.data[0].id;
            }
        } catch (error) {
            console.error("Failed to fetch projects:", error);
        }
    }

    const loadTeam = async (projectId) => {
        try {
            const response = await teamApi.getAllTeam(projectId);
            console.log(response.data);
            if (response.data.length) {
                localStorage.setItem("activeTeam", response.data[0].teamId);
            }
            return response.data[0].teamId;
        } catch (error) {
            console.error("Failed to load team", error);
        }
    };

    const fetchTask = async (projectId, teamId) => {
        try {
            const response = await taskApi.getAllTaskFromTeam(projectId, teamId);
            setCard(response.data);
        } catch (error) {
            console.error("Failed to fetch messages:", error);
        }
    }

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

            client.subscribe("/topic/team/" + activeTeam, (msg) => {
                //const payload = JSON.parse(msg.body);
                //setMessages((prev) => [...prev,payload]); // new prev with new payload
                //console.log(msg);
            })
        }
        client.activate();
        setStompClient(client);
    }

    useEffect(() => {
        const initialize = async () => {
            try {
                const projectId = localStorage.getItem("activeProject");
                //const teamId = localStorage.getItem("activeTeam");

                // 1. THE GUARD: If either is null, stop right here and do nothing.
                if (!projectId) {
                    console.log("Waiting for project and team IDs...");
                    return;
                }
                //const id = await loadProject();
                //if (id) {
                const teamId = await loadTeam(projectId);
                await fetchTask(projectId, teamId);
                //}

                connect();
            } catch (error) {
                console.error("Initialization error:", error);
            }
        };

        initialize();
    }, []);

    return <div className="flex h-full w-full">
        <Column
            title="Pending"
            column="PENDING"
            headingColor="bg-yellow-500"
            cards={cards}
            setCard={setCard}
            stompClient={stompClient}
        />

        <Column
            title="In Progress"
            column="IN_PROGRESS"
            headingColor="bg-blue-500"
            cards={cards}
            setCard={setCard}
            stompClient={stompClient}
        />

        <Column
            title="Completed"
            column="COMPLETED"
            headingColor="bg-green-500"
            cards={cards}
            setCard={setCard}
            stompClient={stompClient}
        />

        <Column
            title="Cancelled"
            column="CANCELLED"
            headingColor="bg-red-500"
            cards={cards}
            setCard={setCard}
            stompClient={stompClient}
        />
    </div>
}

const Column = ({ title, headingColor, column, cards, setCard, stompClient }) => {
    const [openCreateTask, setOpenCreateTask] = useState(false);
    const [active, setActive] = useState(false);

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
        console.log(cardId)
        stompClient.publish({
            destination: "/app/task.StatusUpdate",
            body: JSON.stringify({ task_id: cardId, task_status: column })
        })

        setCard((prevCards) =>
            prevCards.map((card) =>
                card.id === cardId ? { ...card, taskStatus: column } : card
            )
        );
    }

    const filteredCards = cards.filter((c) => c.taskStatus === column);
    return (
        <div className="w-100 m-2">
            {openCreateTask && (
                <TaskForm data={defaultTaskData(column)} closeTaskForm={() => setOpenCreateTask(false)} />
            )}
            <div className={`mb-3 flex items-center justify-between p-3 rounded-lg shadow-sm ${headingColor}`}>
                {/* Left side: Title and Badge */}
                <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
                        {title}
                    </h3>
                    <span className="flex items-center justify-center px-2 py-0.5 bg-gray-900/10 text-gray-700 rounded-full text-xs font-medium">
                        {filteredCards.length}
                    </span>
                </div>

                {/* Right side: Button */}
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
                className={`h-full w-full rounded transition-colors pt-2 ${active ? "bg-neutral-800" : "bg-neutral-400"}`}>
                {filteredCards.map((c) => {
                    return <Card key={c.id} {...c} handleDragStart={handleDragStart} setOpenCreateTask={setOpenCreateTask} />
                })}
            </div>
        </div>
    );
};

const Card = ({ title, id, taskStatus, assigned_to, description, taskPriority, startTime, endTime, handleDragStart, setOpenCreateTask }) => {
    return <>
        <div draggable="true"
            onClick={() => setOpenCreateTask(true)}
            onDragStart={(e) => handleDragStart(e, { id, title, taskStatus })}
            className="cursor-grab active:cursor-grabbing bg-neutral-200 m-2 p-2 rounded">
            <p className="text-sm">{description}</p>
        </div>
    </>
};