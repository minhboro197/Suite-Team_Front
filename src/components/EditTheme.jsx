import { useState } from "react";

// Match these names to the .jpg files inside your `bg/` folder
const bgModules = import.meta.glob('/public/bg/*.jpg');

const AVAILABLE_THEMES = Object.keys(bgModules).map((path) =>
    path.replace('/public/bg/', '').replace('.jpg', '')
);

export default function EditTheme({ project, onClose, onSave }) {
    const [selectedTheme, setSelectedTheme] = useState(project.theme || "default");

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(project.id, selectedTheme);
    };

    return (
        <div
            onClick={onClose}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-lg bg-white p-5 shadow-xl"
            >
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-semibold text-gray-800">
                        Background for "{project.name}"
                    </h3>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 text-lg leading-none"
                    >
                        &times;
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    {/* Theme Thumbnail Grid */}
                    <div className="grid grid-cols-3 gap-3 mb-5">
                        {AVAILABLE_THEMES.map((theme) => (
                            <button
                                key={theme}
                                type="button"
                                onClick={() => setSelectedTheme(theme)}
                                style={{ backgroundImage: `url(${'../bg/' + theme + '.jpg'})` }}
                                className={`h-20 rounded-md bg-cover bg-center border-2 transition flex items-end p-1.5 ${
                                    selectedTheme === theme
                                        ? "border-blue-600 ring-2 ring-blue-300"
                                        : "border-transparent hover:border-gray-300"
                                }`}
                            >
                                <span className="text-[11px] font-medium bg-white/85 text-gray-800 px-1.5 py-0.5 rounded capitalize">
                                    {theme}
                                </span>
                            </button>
                        ))}
                    </div>

                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-md"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-1.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md"
                        >
                            Save Background
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}