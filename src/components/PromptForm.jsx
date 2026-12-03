import { useEffect, useState } from 'react';
import { taskApi } from '../services/api';
import { teamApi } from '../services/api';
export default function PromptModal({
    isOpen,
    onClose,
    onSuccess,
    projectId,
    teamId
}) {
    if (!isOpen) return null;

    const [activeTab, setActiveTab] = useState('prompt');
    const [result, setResult] = useState(false);
    const [prompt, setPrompt] = useState('');
    const [names, setNames] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [emails, setEmails] = useState(null);

    const [taskList, setTaskList] = useState(null);

    const PRIORITY_STYLES = {
        LOW: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
        MEDIUM: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
        HIGH: 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20',
    };

    const getTeamMember = async () => {
        const response = await teamApi.getAllMemberForTeam(localStorage.getItem("activeTeam"))
        setEmails(response.data.map(member => member.email));
        //console.log(response.data);
    }
    useEffect(() => {
        getTeamMember();
    }, [])

    if (!isOpen) return null;

    const handleNameChange = (email, value) => {
        setNames((prev) => ({ ...prev, [email]: value }));
    };

    const handleTaskChange = (index, field, value) => {
        setTaskList((prev) =>
            prev.map((task, i) =>
                i === index ? { ...task, [field]: value } : task
            )
        );
    };
    const handleSaveTask = async (projectId, teamId) => {

        const updatedTasks = taskList?.map((task) => ({
            ...task,
            project_id: projectId,
            team_id: teamId,
        }));

        // 2. Sync React state for the UI
        setTaskList(updatedTasks);

        setError(null);
        try {
            updatedTasks?.forEach((task, idx) => {

                const missingFields = [];
                if (!task.title?.trim()) missingFields.push('title');
                if (!task.description?.trim()) missingFields.push('description');
                if (!task.assigned_to) missingFields.push('assigned_to');

                if (missingFields.length > 0) {
                    throw new Error(
                        `Task #${idx + 1} is missing: ${missingFields.join(', ')}.`
                    );
                }
            });
            const response = await taskApi.pushBulkTask(updatedTasks);
            console.log(response.status);
            if(response.status == 201){
                window.location.reload();
            }
            //console.log(updatedTasks);
            //console.log(response.data);
            //onSuccess?.(taskList);
            //onClose?.();
        } catch (err) {
            setError(err.message);
            console.log(err.message);
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        const trimmed = prompt.trim();
        if (!trimmed || isSubmitting) return;

        setIsSubmitting(true);
        setError(null);

        const userMeta = emails
            .filter((email) => names[email]?.trim())
            .map((email) => ({ [names[email].trim()]: email }));

        try {
            const response = await taskApi.genTasks({
                prompt: trimmed,
                userMeta,
            });

            //console.log(response.data);
            setPrompt('');
            setNames({});
            setResult(true);
            setTaskList(response.data);
            setActiveTab("result")
            //onSuccess?.(response?.data ?? response);
            //onClose?.();
        } catch (err) {
            const message =
                err.response?.data?.message ||
                err.message ||
                'Something went wrong while submitting.';
            setError(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="prompt-modal-title"
        >
            {/* Dimmed background overlay */}
            <div
                onClick={() => !isSubmitting && onClose?.()}
                className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
            />

            {/* Modal dialog card */}
            <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-5 shadow-2xl">
                {isSubmitting ? (
                    /* Loading Screen */
                    <div className="flex min-h-[320px] flex-col items-center justify-center px-4 py-12 text-center">
                        <div className="relative flex h-16 w-16 items-center justify-center">
                            <div className="absolute inset-0 animate-ping rounded-full bg-indigo-400/20" />
                            <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
                        </div>

                        <h3
                            id="prompt-modal-title"
                            className="mt-5 text-base font-semibold text-slate-900"
                        >
                            Generating AI Tasks...
                        </h3>

                        <p className="mt-1.5 max-w-sm text-xs text-slate-500">
                            Analyzing your prompt and assigning tasks to team members. Please
                            do not close this window.
                        </p>

                        <div className="mt-6 h-1.5 w-48 overflow-hidden rounded-full bg-slate-100">
                            <div className="h-full w-2/3 animate-pulse rounded-full bg-indigo-600" />
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Header */}
                        <div className="mb-3 flex items-center justify-between">
                            
                            <h2
                                id="prompt-modal-title"
                                className="text-base font-semibold text-slate-900"
                            >
                                Generate AI Tasks
                                <small> ⓘ This function is rate limited</small>
                            </h2>
                            
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Close modal"
                                className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                            >
                                <svg
                                    className="h-5 w-5"
                                    viewBox="0 0 20 20"
                                    fill="currentColor"
                                >
                                    <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                                </svg>
                            </button>
                        </div>
                        
                        {/* Prompt / Result Switch Button */}
                        <div className="mb-4 inline-flex rounded-lg bg-slate-100 p-1">
                            <button
                                type="button"
                                onClick={() => setActiveTab('prompt')}
                                className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition ${activeTab === 'prompt'
                                    ? 'bg-white text-slate-900 shadow-sm'
                                    : 'text-slate-600 hover:text-slate-900'
                                    }`}
                            >
                                Prompt
                            </button>

                            <button
                                type="button"
                                onClick={() => setActiveTab('result')}
                                className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium transition ${activeTab === 'result'
                                    ? 'bg-white text-slate-900 shadow-sm'
                                    : 'text-slate-600 hover:text-slate-900'
                                    }`}
                            >
                                Result
                                {result && (
                                    <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
                                )}
                            </button>
                        </div>

                        {activeTab === 'prompt' ? (
                            /* Prompt Tab */
                            <form onSubmit={handleSubmit}>
                                <textarea
                                    id="prompt-input"
                                    rows={5}
                                    autoFocus
                                    value={prompt}
                                    onChange={(e) => setPrompt(e.target.value)}
                                    placeholder="Enter task breakdown or prompt..."
                                    className="w-full resize-y rounded-lg border border-slate-300 bg-slate-50 p-3 text-sm text-slate-900 placeholder-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                                />

                                {emails?.length > 0 && (
                                    <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                                        <span className="mb-2 block text-xs font-semibold text-slate-700">
                                            Team Members
                                        </span>

                                        <div className="space-y-2">
                                            {emails.map((email) => (
                                                <div key={email} className="flex items-center gap-3">
                                                    <span className="w-1/2 truncate text-xs font-medium text-slate-600">
                                                        {email}
                                                    </span>
                                                    <input
                                                        type="text"
                                                        value={names[email] ?? ''}
                                                        onChange={(e) =>
                                                            handleNameChange(email, e.target.value)
                                                        }
                                                        placeholder="Name in prompt (e.g. ryota)"
                                                        className="w-1/2 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {error && (
                                    <p className="mt-2 text-xs font-medium text-red-600">
                                        {error}
                                    </p>
                                )}

                                <div className="mt-4 flex items-center justify-end gap-2">
                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={!prompt.trim()}
                                        className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300"
                                    >
                                        Submit
                                    </button>
                                </div>
                            </form>
                        ) : (
                            /* Result Tab */
                            <div>
                                {!result ? (
                                    <div className="flex min-h-[220px] flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center">
                                        <p className="text-sm font-medium text-slate-600">
                                            No result yet
                                        </p>
                                        <p className="mt-1 text-xs text-slate-400">
                                            Submit a prompt to generate and view tasks here.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => setActiveTab('prompt')}
                                            className="mt-3 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-600 transition hover:bg-indigo-100"
                                        >
                                            Go to Prompt
                                        </button>
                                    </div>
                                ) : taskList?.length > 0 ? (
                                    <div className="max-h-80 space-y-2.5 overflow-y-auto pr-1 text-left">
                                        {taskList.map((item, idx) => {
                                            const assigneeOptions = Array.from(
                                                new Set([...(emails ?? []), item.assigned_to].filter(Boolean))
                                            );

                                            return (
                                                <div
                                                    key={item.id ?? idx}
                                                    className="space-y-2 rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-left"
                                                >
                                                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                                        <input
                                                            type="text"
                                                            value={item.title ?? ''}
                                                            onChange={(e) =>
                                                                handleTaskChange(idx, 'title', e.target.value)
                                                            }
                                                            placeholder="Task title"
                                                            className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                                        />

                                                        {assigneeOptions.length > 0 ? (
                                                            <select
                                                                value={item.assigned_to ?? ''}
                                                                onChange={(e) =>
                                                                    handleTaskChange(
                                                                        idx,
                                                                        'assigned_to',
                                                                        e.target.value || null
                                                                    )
                                                                }
                                                                className="shrink-0 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                                            >
                                                                <option value="">Unassigned</option>
                                                                {assigneeOptions.map((email) => (
                                                                    <option key={email} value={email}>
                                                                        {email}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        ) : (
                                                            <input
                                                                type="email"
                                                                value={item.assignedTo ?? ''}
                                                                onChange={(e) =>
                                                                    handleTaskChange(
                                                                        idx,
                                                                        'assignedTo',
                                                                        e.target.value
                                                                    )
                                                                }
                                                                placeholder="Assignee email"
                                                                className="shrink-0 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 placeholder-indigo-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                                            />
                                                        )}
                                                    </div>

                                                    <textarea
                                                        rows={2}
                                                        value={item.description ?? ''}
                                                        onChange={(e) =>
                                                            handleTaskChange(idx, 'description', e.target.value)
                                                        }
                                                        placeholder="Task description"
                                                        className="w-full resize-y rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-600 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                                    />

                                                    <div>
                                                        <select
                                                            value={item.taskPriority ?? 'MEDIUM'}
                                                            onChange={(e) =>
                                                                handleTaskChange(
                                                                    idx,
                                                                    'taskPriority',
                                                                    e.target.value
                                                                )
                                                            }
                                                            className={`cursor-pointer rounded-full border-0 px-2.5 py-0.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 ${PRIORITY_STYLES[
                                                                item.taskPriority?.toUpperCase()
                                                            ] ?? 'bg-slate-100 text-slate-700'
                                                                }`}
                                                        >
                                                            <option value="LOW">LOW</option>
                                                            <option value="MEDIUM">MEDIUM</option>
                                                            <option value="HIGH">HIGH</option>
                                                        </select>
                                                    </div>

                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <label className="flex items-center gap-1.5 text-xs text-slate-500">
                                                            <span>Start</span>
                                                            <input
                                                                type="date"
                                                                value={item.startTime ?? ''}
                                                                onChange={(e) =>
                                                                    handleTaskChange(idx, 'startTime', e.target.value)
                                                                }
                                                                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                                            />
                                                        </label>

                                                        <label className="flex items-center gap-1.5 text-xs text-slate-500">
                                                            <span>End</span>
                                                            <input
                                                                type="date"
                                                                value={item.endTime ?? ''}
                                                                onChange={(e) =>
                                                                    handleTaskChange(idx, 'endTime', e.target.value)
                                                                }
                                                                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                                            />
                                                        </label>
                                                    </div>

                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <pre className="max-h-80 overflow-auto rounded-lg border border-slate-200 bg-slate-900 p-3 text-xs text-slate-100">
                                        {typeof result === 'string'
                                            ? result
                                            : JSON.stringify(result, null, 2)}
                                    </pre>
                                )}

                                {error && (
                                    <p className="mt-2 text-xs font-medium text-red-600">
                                        {error}
                                    </p>
                                )}

                                <div className="mt-4 flex items-center justify-end gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('prompt')}
                                        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                                    >
                                        Edit Prompt
                                    </button>   

                                    <button
                                        type="button"
                                        onClick={() => { handleSaveTask(projectId, teamId) }}
                                        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
                                    >
                                        Done
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}