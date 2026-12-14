import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useRef,useEffect } from "react";

const MEDIA = {
  kanban: "vids/Kanban.mp4",
  chat: "vids/Chat.mp4",
  gantt: "vids/gantt.mp4",
  files: "vids/FileSearch.mp4",
  minutes: "vids/Aitask.mp4",
  summary: "vids/ChatSum.mp4",
  setup: "vids/CreateProject.mp4",
};

const Icon = ({ name, className = "" }) => (
  <i className={`fa-solid fa-${name} ${className}`} aria-hidden="true" />
);

function Media({ src, label }) {
  const isVideo = /\.(mp4|webm|ogg)$/i.test(src || "");
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true; // React doesn't always set the muted attribute, and autoplay needs it

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.4 } // play once 40% of the video is visible
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [src]);

  return (
    <div className={`aspect-video w-full overflow-hidden rounded-xl bg-gray-50 shadow-lg ${src ? "border border-gray-200" : "border-2 border-dashed border-gray-300"}`}>
      {!src ? (
        <div className="flex h-full flex-col items-center justify-center gap-2 px-4 text-center text-gray-400">
          <Icon name="circle-play" className="text-5xl" />
          <p className="text-sm">Add a video or GIF: {label}</p>
        </div>
      ) : isVideo ? (
        <video
          ref={videoRef}
          src={src}
          className="h-full w-full object-cover"
          loop
          muted
          playsInline
          preload="metadata"
        />
      ) : (
        <img src={src} alt={label} className="h-full w-full object-cover" />
      )}
    </div>
  );
}

function Feature({ id, icon, title, text, points, media, label, flip, tint }) {
  return (
    <section id={id} className={`scroll-mt-16 py-16 md:py-24 ${tint ? "bg-gray-200" : "bg-white"}`}>
      <div className="mx-auto grid max-w-screen-xl items-center gap-10 px-4 md:grid-cols-2 md:gap-16">
        <div className={flip ? "md:order-2" : ""}>
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-600">
            <Icon name={icon} />
          </span>
          <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl">{title}</h2>
          <p className="mt-4 max-w-prose text-lg text-gray-600">{text}</p>
          <ul className="mt-6 space-y-3">
            {points.map(([i, p]) => (
              <li key={p} className="flex items-start gap-3 text-gray-700">
                <Icon name={i} className="fa-fw text-lg leading-6 text-blue-600" />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div className={flip ? "md:order-1" : ""}>
          <Media src={media} label={label} />
        </div>
      </div>
    </section>
  );
}

function AiPanel({ title, text, media, label }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6">
      <h3 className="flex items-center gap-3 text-xl font-bold text-gray-900">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-600 text-white">
          <Icon name="wand-magic-sparkles" />
        </span>
        {title}
      </h3>
      <p className="mt-3 text-gray-600">{text}</p>
      <div className="mt-5">
        <Media src={media} label={label} />
      </div>
    </div>
  );
}

const STEPS = [
  ["Create a project", "Name it and set the dates. Your board, timeline, chat and files are ready right away.", "folder-plus"],
  ["Form a team", "Group the people who work together. One team can own several projects.", "users"],
  ["Add members", "Invite people by email and they land in the right team and project.", "user-plus"],
];

export default function Landing() {
  const token = localStorage.getItem("atk");
  const primary =
    "rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus:ring-4 focus:ring-blue-300";

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <header>
        <div className="mx-auto max-w-screen-xl px-4 py-16 text-center md:py-24">
          <h1 className="mx-auto max-w-4xl text-4xl font-extrabold tracking-tight text-gray-900 md:text-6xl">
            One workspace where your team's work moves in real time
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600">
            Plan on a Kanban board, talk in chat, track the timeline and share files. Everything updates for everyone the moment it changes.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to={token ? "/kanban" : "/signup"} className={primary}>
              {token ? "Go to Kanban" : "Get started free"}
            </Link>
            <a href="#kanban" className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 transition-colors hover:bg-gray-50">
              See the features
            </a>
          </div>
        </div>
      </header>

      <Feature
        id="kanban"
        tint
        icon="table-columns"
        title="Cards move and comments appear for everyone, instantly"
        text="Drag a task to a new column and your teammates see it land. Comments on a task show up live, so the discussion stays next to the work."
        points={[
          ["up-down-left-right", "Drag and drop tasks between columns"],
          ["comment-dots", "Comments update live inside each task"],
          ["arrows-rotate", "Every change syncs without a refresh"],
        ]}
        media={MEDIA.kanban}
        label="realtime Kanban and task comments"
      />

      <Feature
        id="chat"
        flip
        icon="comments"
        title="Chat with your team without leaving the project"
        text="Send messages that arrive immediately. Attach files when a screenshot or a document says it better."
        points={[
          ["bolt", "Realtime messages for every team"],
          ["paperclip", "Attach and share files in the conversation"],
          ["paper-plane", "Send with one click"],
        ]}
        media={MEDIA.chat}
        label="realtime chat with file upload"
      />

      <Feature
        id="gantt"
        tint
        icon="chart-gantt"
        title="See the whole schedule on one timeline"
        text="Every task with a start and end date appears on the Gantt chart, so you can spot overlaps and delays before they slip."
        points={[
          ["calendar-days", "Every task laid out by start and end date"],
          ["hourglass-half", "Spot overlaps and delays early"],
        ]}
        media={MEDIA.gantt}
        label="Gantt chart timeline"
      />

      <Feature
        id="files"
        flip
        icon="folder-open"
        title="Find any file in seconds"
        text="All your project files live on the Files page. Search by name and download what you need."
        points={[
          ["magnifying-glass", "Search files by name"],
          ["download", "Download with one click"],
        ]}
        media={MEDIA.files}
        label="file search and download"
      />

      {/* AI */}
      <section id="ai" className="scroll-mt-16 bg-white py-16 md:py-24">
        <div className="mx-auto max-w-screen-xl px-4">
          <h2 className="max-w-2xl text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl">
            Let AI handle the follow-up work
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-gray-600">
            Skip retyping notes and scrolling back through long threads.
          </p>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <AiPanel
              title="Meeting minutes to tasks"
              text="Paste your minutes. AI finds the action items and creates tasks for your board."
              media={MEDIA.minutes}
              label="AI creating tasks from meeting minutes"
            />
            <AiPanel
              title="Chat summary"
              text="Catch up on a long conversation and get the key points in seconds."
              media={MEDIA.summary}
              label="AI chat summary"
            />
          </div>
        </div>
      </section>

      {/* Setup */}
      <section id="setup" className="scroll-mt-16 bg-gray-50 py-16 md:py-24">
        <div className="mx-auto max-w-screen-xl px-4">
          <h2 className="max-w-2xl text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl">
            Set up your workspace in three steps
          </h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {STEPS.map(([t, d, icon], i) => (
              <li key={t}>
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                    {i + 1}
                  </span>
                  <h3 className="text-lg font-bold text-gray-900">{t}</h3>
                  <Icon name={icon} className="ml-auto text-xl text-blue-600" />
                </div>
                <p className="mt-3 text-gray-600">{d}</p>
              </li>
            ))}
          </ol>
          <div className="mx-auto mt-12 max-w-4xl">
            <Media src={MEDIA.setup} label="creating a project, team and members" />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-blue-600 py-16 md:py-20">
        <div className="mx-auto max-w-screen-xl px-4 text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-white md:text-4xl">
            Bring your team into one workspace
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-blue-100">Create your first project in a minute.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to={token ? "/home" : "/signup"}
              className="rounded-lg bg-white px-6 py-3 font-semibold text-blue-700 transition-colors hover:bg-blue-50 focus:ring-4 focus:ring-blue-300"
            >
              {token ? "Go to Kanban" : "Get started free"}
            </Link>
            {!token && (
              <Link to="/signin" className="rounded-lg border border-blue-300 px-6 py-3 font-semibold text-white transition-colors hover:bg-blue-700">
                Sign in
              </Link>
            )}
          </div>
        </div>
      </section>

      <footer className="border-t border-gray-200 bg-white py-8 text-center text-sm text-gray-500">
        © 2026 Aurora
      </footer>
    </div>
  );
}