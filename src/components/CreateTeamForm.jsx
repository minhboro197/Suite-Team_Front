// src/components/CreateTeamForm.jsx
import { useState } from "react";

export default function CreateTeamForm({ onClose, onSubmit }) {
  const [form, setForm] = useState({
    name: "",
    members: [""],
  });

  const handleMemberChange = (index, value) => {
    const newMembers = [...form.members];
    newMembers[index] = value;
    setForm({ ...form, members: newMembers });
  };

  const addMemberField = () => {
    setForm({ ...form, members: [...form.members, ""] });
  };

  const removeMemberField = (index) => {
    const newMembers = form.members.filter((_, i) => i !== index);
    setForm({ ...form, members: newMembers });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form); // send data up to parent
    onClose(); // close modal
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50">
      <form
        onSubmit={handleSubmit}
        className="w-96 rounded-2xl p-6 shadow-lg"
      >
        <h2 className="mb-4 text-xl font-bold">Create Team</h2>

        {/* Password */}
        <input
          type="password"
          name="password"
          placeholder="Team Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="mb-3 w-full rounded border px-3 py-2"
          required
        />

        {/* Dynamic Member Emails */}
        <div className="mb-3">
          <label className="mb-2 block font-semibold">Team Members</label>
          {form.members.map((member, index) => (
            <div key={index} className="mb-2 flex items-center gap-2">
              <input
                type="email"
                placeholder={`Member ${index + 1} Email`}
                value={member}
                onChange={(e) => handleMemberChange(index, e.target.value)}
                className="w-full rounded border px-3 py-2"
                required
              />
              {index > 0 && (
                <button
                  type="button"
                  onClick={() => removeMemberField(index)}
                  className="rounded bg-red-500 px-2 py-1 text-white hover:bg-red-600"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={addMemberField}
            className="mt-2 rounded bg-blue-500 px-3 py-1 text-white hover:bg-blue-600"
          >
            + Add Member
          </button>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded bg-gray-300 px-3 py-1"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded bg-blue-600 px-3 py-1 text-white"
          >
            Submit
          </button>
        </div>
      </form>
    </div>
  );
}
