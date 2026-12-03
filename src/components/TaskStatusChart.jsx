import { useMemo } from "react";
import { Chart } from "react-google-charts";

const STATUSES = [
    { key: "PENDING", label: "Pending", color: "#f59e0b", dot: "bg-amber-500" },
    { key: "IN_PROGRESS", label: "In progress", color: "#3b82f6", dot: "bg-blue-500" },
    { key: "COMPLETE", label: "Complete", color: "#22c55e", dot: "bg-green-500" },
];

// "in progress" / "IN-PROGRESS" -> IN_PROGRESS, "COMPLETED" / "DONE" -> COMPLETE
const normalizeStatus = (status) => {
    const value = String(status ?? "").trim().toUpperCase().replace(/[\s-]+/g, "_");
    return value === "COMPLETED" || value === "DONE" ? "COMPLETE" : value;
};

export default function TaskStatusChart({ tasks = [] }) {
    const counts = useMemo(() => {
        const result = { PENDING: 0, IN_PROGRESS: 0, COMPLETE: 0 };
        tasks.forEach((task) => {
            const key = normalizeStatus(task.taskStatus);
            if (key in result) result[key] += 1;
        });
        return result;
    }, [tasks]);

    const max = Math.max(...Object.values(counts));

    const data = [
        ["Status", "Tasks", { role: "style" }],
        ...STATUSES.map((s) => [
            s.label,
            counts[s.key],
            `point { size: 7; fill-color: ${s.color}; }`, // colours each dot by status
        ]),
    ];

    const options = {
        curveType: "function", // smooth bezier curve
        legend: "none",
        colors: ["#6366f1"],
        lineWidth: 3,
        backgroundColor: "transparent",
        fontSize: 11,
        chartArea: { left: 28, right: 14, top: 12, bottom: 28 },
        hAxis: { textStyle: { color: "#6b7280" } },
        vAxis: {
            format: "0", // whole numbers only
            viewWindow: { min: 0 },
            textStyle: { color: "#6b7280" },
            gridlines: { color: "#e5e7eb" },
            // small counts: one tick per integer, with one step of headroom
            ticks: max <= 6 ? Array.from({ length: max + 2 }, (_, i) => i) : undefined,
        },
    };

    return (
        <section className="rounded-lg border border-gray-200 bg-white shadow-sm">
            <div className="flex items-center justify-between px-3 pt-3">
                <h3 className="text-sm font-semibold text-gray-700">Tasks by status</h3>
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                    {tasks.length} total
                </span>
            </div>

            {tasks.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-gray-500">
                    No tasks yet. Create a task to see its status here.
                </p>
            ) : (
                <>
                    <Chart
                        chartType="LineChart"
                        width="100%"
                        height="170px"
                        data={data}
                        options={options}
                        loader={<div className="py-12 text-center text-xs text-gray-400">Loading chart…</div>}
                    />
                    <ul className="grid grid-cols-3 gap-1 border-t border-gray-100 px-3 py-2 text-center">
                        {STATUSES.map((s) => (
                            <li key={s.key} className="text-xs text-gray-600">
                                <span className={`mr-1 inline-block h-2 w-2 rounded-full ${s.dot}`} />
                                {s.label}
                                <div className="text-sm font-semibold text-gray-800">{counts[s.key]}</div>
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </section>
    );
}