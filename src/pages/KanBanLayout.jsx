
import Kanban from "./Kanban";
import ProjectSidePanel from "./ProjectSidePanel";
import { useState } from "react";
export default function KanBanLayout({ children }) {
    const [theme, setTheme] = useState(null);
    const [selectedTask, setSelectedTask] = useState(null);

    const currtheme = theme == null ? 1 : theme;

    // 1. Callback function that receives data from the child
    const handleChildData = (dataFromChild) => {
        setTheme(dataFromChild);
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
                <main style={{ backgroundImage: `url(${'../bg/' + currtheme + '.jpg'})` }}
                    className="bg-cover bg-center bg-no-repeat w-full rounded-lg flex-1 p-8 overflow-y-auto bg-white transition-all duration-300">
                    {children ? children : (
                        <div>
                            <Kanban taskData={handleChildTaskData}></Kanban>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}