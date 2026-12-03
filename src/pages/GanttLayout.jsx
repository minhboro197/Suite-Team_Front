import GanttChart from "./GanttChart";
import ProjectSidePanel from "./ProjectSidePanel";
import { useState } from "react";

export default function GanttLayout({ children }) {
    const [selectedTask, setSelectedTask] = useState(null);
    const handleChildData = (dataFromChild) => {
        //setMessage(dataFromChild);
    };

    const handleChildTaskData = (data) => {
        //console.log(data);
        setSelectedTask(data);
    }
    return (
        <div className="min-h-screen bg-white flex flex-col">

            {/* Bottom Section: Sidebar + Main Content */}
            <div className="flex flex-1 overflow-hidden">

                <ProjectSidePanel onSendData={handleChildData} taskData={selectedTask}/>

                {/* Main Page Content */}
                <main className="flex-1 p-1 overflow-y-auto bg-white transition-all duration-300">
                    {children ? children : (
                        <div>
                            <GanttChart taskData={handleChildTaskData}></GanttChart>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}