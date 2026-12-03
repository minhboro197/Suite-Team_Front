import { useEffect, useRef, useState } from "react";
import { chatApi } from "../services/api";

const OPTIONS = [
  { value: 10, title: "Last 10 messages", hint: "A quick catch-up on what was just said." },
  { value: 20, title: "Last 20 messages", hint: "More context for longer conversations." },
];

export default function SummaryModal({
  isOpen,
  onClose,
  isLoading = false,
  defaultCount = 10,
  data,
}) {
  const dialogRef = useRef(null);
  const resultDialogRef = useRef(null);

  const [count, setCount] = useState(defaultCount);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [summaryResult, setSummaryResult] = useState(null);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  const loading = isLoading || isSubmitting;

  // Sync the selection dialog with isOpen (hide it once summaryResult is ready)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !summaryResult) {
      setCount(defaultCount);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, defaultCount, summaryResult]);

  // Sync the result dialog with summaryResult
  useEffect(() => {
    const resultDialog = resultDialogRef.current;
    if (!resultDialog) return;

    if (summaryResult) {
      if (!resultDialog.open) resultDialog.showModal();
    } else if (resultDialog.open) {
      resultDialog.close();
    }
  }, [summaryResult]);

  // Escape key: keep the dialog open while a request is running
  const handleCancel = (e) => {
    if (loading) e.preventDefault();
  };

  const handleSelectionClose = () => {
    // Only notify parent if we aren't transitioning to the result dialog
    if (!summaryResult) {
      setError(null);
      onClose?.();
    }
  };

  const handleResultClose = () => {
    setSummaryResult(null);
    setCopied(false);
    onClose?.();
  };

  const handleCopy = async () => {
    if (!summaryResult) return;
    await navigator.clipboard.writeText(summaryResult);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await chatApi.aiSumChat(data?.slice(-count));
      //console.log(response);
      const text =
        typeof response.data === "string"
          ? response.data
          : response.data?.summary ??
            response.data?.result ??
            response.data?.message ??
            JSON.stringify(response.data, null, 2);

      setSummaryResult(text);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to generate summary. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* 1. Selection & Loading Dialog */}
      <dialog
        ref={dialogRef}
        onClose={handleSelectionClose}
        onCancel={handleCancel}
        aria-labelledby="summary-modal-title"
        aria-describedby="summary-modal-desc"
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-0 shadow-xl backdrop:bg-slate-900/50"
      >
        {loading ? (
          <div className="flex min-h-[320px] flex-col items-center justify-center px-4 py-12 text-center">
            <div className="relative flex h-16 w-16 items-center justify-center">
              <div className="absolute inset-0 animate-ping rounded-full bg-indigo-400/20" />
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
            </div>

            <h3
              id="summary-modal-title"
              className="mt-5 text-base font-semibold text-slate-900"
            >
              Generating AI Summary...
            </h3>

            <p id="summary-modal-desc" className="mt-1.5 max-w-sm text-xs text-slate-500">
              Reading the last {count} messages and writing a summary. Please do not
              close this window.
            </p>

            <div className="mt-6 h-1.5 w-48 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-2/3 animate-pulse rounded-full bg-indigo-600" />
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6">
            <small>ⓘ This function is rate limited</small>
            <h2 id="summary-modal-title" className="text-lg font-semibold text-slate-900">
              Summarize this chat
            </h2>
            <p id="summary-modal-desc" className="mt-1 text-sm text-slate-600">
              Choose how many recent messages to summarize
            </p>

            <fieldset className="mt-5 space-y-3">
              <legend className="sr-only">Number of messages to summarize</legend>

              {OPTIONS.map((opt) => {
                const selected = count === opt.value;
                return (
                  <label key={opt.value} className="block cursor-pointer">
                    <input
                      type="radio"
                      name="summary-count"
                      value={opt.value}
                      checked={selected}
                      onChange={() => setCount(opt.value)}
                      className="peer sr-only"
                    />
                    <div
                      className={`flex items-start gap-3 rounded-xl border p-4 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-500 peer-focus-visible:ring-offset-2 ${
                        selected
                          ? "border-indigo-600 bg-indigo-50"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                          selected ? "border-indigo-600" : "border-slate-300"
                        }`}
                      >
                        {selected && <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />}
                      </span>
                      <span>
                        <span className="block text-sm font-medium text-slate-900">{opt.title}</span>
                        <span className="block text-sm text-slate-600">{opt.hint}</span>
                      </span>
                    </div>
                  </label>
                );
              })}
            </fieldset>

            {error && (
              <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
                {error}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
              >
                Summarize last {count}
              </button>
            </div>
          </form>
        )}
      </dialog>

      {/* 2. Summary Result Dialog */}
      <dialog
        ref={resultDialogRef}
        onClose={handleResultClose}
        aria-labelledby="summary-result-title"
        className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl bg-white p-0 shadow-xl backdrop:bg-slate-900/50"
      >
        <div className="p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 id="summary-result-title" className="text-lg font-semibold text-slate-900">
              Chat Summary
            </h2>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
              Last {count} messages
            </span>
          </div>

          <div className="mt-4 max-h-[60vh] overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed whitespace-pre-line text-slate-700">
            {summaryResult}
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              {copied ? "Copied!" : "Copy"}
            </button>
            <button
              type="button"
              onClick={handleResultClose}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
            >
              Done
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}