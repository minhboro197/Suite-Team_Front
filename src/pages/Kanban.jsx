import React from "react";
import { useState, useEffect } from "react";
import ChatBox from "./ChatBox";
import { projectApi, taskApi, teamApi } from "../services/api";
import SockJS from "sockjs-client/dist/sockjs";
import { Client } from "@stomp/stompjs"
import FileUpload from "./FileUpload";

export default function Kanban() {

    return <>
        <div className="h-screen w-full">
            <div className="z-0">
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
        if (response.data.length) {
        localStorage.setItem("activeTeam", response.data[0].teamId);
        }
    } catch (error) {
        console.error("Failed to load team", error);
    }
    };

    const fetchTask = async (projectId) => {
        try {
            const response = await taskApi.getAllTask(projectId);
            setCard(response.data);
        } catch (error) {
            console.error("Failed to fetch messages:", error);
        }
    }

    const connect = () => {
        const stompHeaders = {
            'Authorization': `Bearer ${localStorage.getItem('atk')}`,
        };
        const socket = new SockJS('http://192.168.10.20:8080/ws');
        const client = new Client({
            webSocketFactory: () => socket,
            reconnectDelay: 5000,
            connectHeaders: stompHeaders,
        });

        client.onConnect = () => {
            setConnected(true);

            client.subscribe("/topic/team/1", (msg) => {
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
                const id = await loadProject();
                if(id){
                    await loadTeam(id);
                    await fetchTask(id);
                }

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
            <div className={`mb-3 flex items-center p-2 rounded ${headingColor}`}>
                <h3 className="text-md">{title}</h3>
                <span className="rounded text-sm">{filteredCards.length}</span>
            </div>
            <div onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleOnDrop}
                className={`h-full w-full rounded transition-colors pt-2 ${active ? "bg-neutral-800" : "bg-neutral-400"}`}>
                {filteredCards.map((c) => {
                    return <Card key={c.id} {...c} handleDragStart={handleDragStart} />
                })}
            </div>
        </div>
    );
};

const Card = ({ title, id, taskStatus, handleDragStart }) => {
    return <>
        <div draggable="true"
            onDragStart={(e) => handleDragStart(e, { id, title, taskStatus })}
            className="cursor-grab active:cursor-grabbing bg-neutral-200 m-2 p-2 rounded">
            <p className="text-sm">{title}</p>
        </div>
    </>
};