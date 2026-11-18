
import FileStorage from "./FileStorage";
import ProjectSidePanel from "./ProjectSidePanel";

export default function FileStorageLayout({ children }) {

    const handleChildData = (dataFromChild) => {
        //setMessage(dataFromChild);
    };

    return (
        <div className="min-h-screen bg-white flex flex-col">

            {/* Bottom Section: Sidebar + Main Content */}
            <div className="flex flex-1 overflow-hidden">

                <ProjectSidePanel onSendData={handleChildData} />

                {/* Main Page Content */}
                <main className="flex-1 p-8 overflow-y-auto bg-white transition-all duration-300">
                    {children ? children : (
                        <div>
                            <FileStorage></FileStorage>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}