import { useMemo } from "react";

const DAY_MS = 24 * 60 * 60 * 1000;

// "2026-12-03" -> local midnight. (new Date("2026-12-03") is UTC and can shift a day.)
const parseLocalDate = (value) => {
    if (!value) return null;
    const [y, m, d] = String(value).slice(0, 10).split("-").map(Number);
    return y && m && d ? new Date(y, m - 1, d) : null;
};

const isComplete = (status) => /^(COMPLETE|DONE)/i.test(String(status ?? ""));

const dueLabel = (daysLeft) =>
    daysLeft === 0 ? "Today" : daysLeft === 1 ? "Tomorrow" : `${daysLeft} days`;

// Full class strings so Tailwind can detect them.
const dueBadge = (daysLeft) =>
    daysLeft === 0
        ? "bg-red-100 text-red-700"
        : daysLeft === 1
            ? "bg-orange-100 text-orange-700"
            : "bg-yellow-100 text-yellow-800";

const statusText = (status) =>
    String(status ?? "").replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());

export default function DueSoonList({ tasks = [], days = 3, includeCompleted = false }) {
    const dueSoon = useMemo(() => {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        return tasks
            .map((task) => {
                const due = parseLocalDate(task.endTime);
                return { ...task, due, daysLeft: due ? Math.round((due - today) / DAY_MS) : null };
            })
            .filter((t) => t.daysLeft !== null && t.daysLeft >= 0 && t.daysLeft <= days)
            .filter((t) => includeCompleted || !isComplete(t.taskStatus))
            .sort((a, b) => a.daysLeft - b.daysLeft);
    }, [tasks, days, includeCompleted]);

    return (
        <section className="rounded-lg border border-gray-200 bg-white shadow-sm">
            <div className="flex items-center justify-between px-3 pt-3 pb-2">
                <h3 className="text-sm font-semibold text-gray-700">Due in the next {days} days</h3>
                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-600">
                    {dueSoon.length}
                </span>
            </div>

            {dueSoon.length === 0 ? (
                <p className="px-3 pb-4 text-center text-sm text-gray-500">
                    Nothing is due in the next {days} days.
                </p>
            ) : (
                <ul className="divide-y divide-gray-100">
                    {dueSoon.map((task) => (
                        <li key={task.id} className="flex items-start justify-between gap-2 px-3 py-2">
                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-gray-800" title={task.title}>
                                    {task.title}
                                </p>
                                <p className="truncate text-xs text-gray-500">
                                    {statusText(task.taskStatus)}, ends{" "}
                                    {task.due.toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                                </p>
                                {task.assignedToEmail && (
                                    <p className="truncate text-xs text-gray-400" title={task.assignedToEmail}>
                                        {task.assignedToEmail}
                                    </p>
                                )}
                            </div>
                            <span
                                className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${dueBadge(task.daysLeft)}`}
                            >
                                {dueLabel(task.daysLeft)}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}