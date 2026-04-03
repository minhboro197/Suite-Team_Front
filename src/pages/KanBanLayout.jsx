
import Kanban from "./Kanban";
import ProjectSidePanel from "./ProjectsPage";

export default function KanBanLayout({ children }) {
    return (
        <div className="min-h-screen bg-white flex flex-col">

            {/* Bottom Section: Sidebar + Main Content */}
            <div className="flex flex-1 overflow-hidden">
                
                <ProjectSidePanel />

                {/* Main Page Content */}
                <main className="flex-1 p-8 overflow-y-auto bg-white transition-all duration-300">
                    {children ? children : (
                        <div>
                            <Kanban></Kanban>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}