import { useEffect, useState, useRef } from "react";
import { commentApi } from "../services/api";

export default function CommentModel({stompClient, taskId, projectId }) {

    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState("");
    const commentEndRef = useRef(null);

    const addComment = async (payload) => {
        try {
            console.log(projectId)
            await commentApi.addComment(payload);
            stompClient.publish({
                destination: "/app/task.NewComment",
                body: JSON.stringify({ project_id: projectId, task_id: taskId })
            })
        } catch (err) {
            console.log(err);
        }
    }
    const handleAddComment = () => {
        const trimmed = newComment.trim();
        if (!trimmed) return;
        const tempId = Date.now();
        setComments((prev) => [
            ...prev,
            {
                id: tempId,
                userEmail: localStorage.getItem("email") || "User",
                content: trimmed,
            },
        ]);
        const payload = {
            taskId: taskId,
            content: trimmed
        }
        addComment(payload);
        setNewComment("");
    };

    useEffect(() => {
        commentEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [comments])

    const getComment = async () => {
        const response = await commentApi.getAllCommentForTask(taskId);
        //console.log(response.data);
        setComments(response.data ?? []);
    }
    useEffect(() => {
        //console.log(taskId);
        getComment();
        //console.log(comments)
    }, [])



    return (
        <>
            < div className="ring-1 ring-blue-500 my-5 rounded-lg p-4 bg-gray-50/60 text-left" >
                <h3 className="text-sm font-semibold text-gray-700 mb-3">
                    Comments ({comments.length})
                </h3>

                {/* Comments List */}
                <div className="space-y-2.5 max-h-48 overflow-y-auto mb-3 pr-1">
                    {comments.length === 0 ? (
                        <p className="text-xs text-gray-400 italic">No comments yet.</p>
                    ) : (
                        comments.map((comment) => (
                            <div
                                key={comment.id}
                                className="bg-white p-2.5 rounded-md border border-gray-200 shadow-xs"
                            >
                                <p className="text-xs font-semibold text-gray-800">{comment.userEmail}</p>
                                <p className="text-sm text-gray-600 mt-0.5 whitespace-pre-wrap">
                                    {comment.content}
                                </p>
                            </div>
                        ))
                    )}
                    <div ref={commentEndRef}></div>
                </div>

                {/* Enter Comment Box */}
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                e.preventDefault(); // Prevents submitting the parent Edit Task form
                                handleAddComment();
                            }
                        }}
                        placeholder="Write a comment..."
                        className="flex-1 text-sm border border-gray-300 rounded-md px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                        type="button"
                        onClick={handleAddComment}
                        className="px-3 py-1.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition shrink-0"
                    >
                        Post
                    </button>
                </div>
            </div >
        </>
    );
}