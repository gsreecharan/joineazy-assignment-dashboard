import { useState, useEffect } from "react";
import { Users, Crown, Plus, UserPlus, AlertCircle } from "lucide-react";
import { useApp } from "../context/AppContext";
import Modal from "./Modal";

export default function GroupModal({ isOpen, onClose, course }) {
  const { groupsByCourseMap, usersById, createGroup, joinGroup } = useApp();
  const [activeTab, setActiveTab] = useState("create");
  const [groupName, setGroupName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setGroupName("");
      setError("");
      setActiveTab("create");
    }
  }, [isOpen]);

  if (!isOpen || !course) return null;

  const courseGroups = groupsByCourseMap.get(course.id) || [];

  const handleCreate = (e) => {
    e.preventDefault();
    setError("");
    const result = createGroup({ courseId: course.id, name: groupName });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onClose();
  };

  const handleJoin = (groupId) => {
    setError("");
    const result = joinGroup({ courseId: course.id, groupId });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Course Groups — ${course.code}`}
      subtitle="Create a new group (you become leader) or join an existing team."
    >
      {/* Tab Switcher */}
      <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950 rounded-xl border border-slate-800 mb-5">
        <button
          type="button"
          onClick={() => {
            setActiveTab("create");
            setError("");
          }}
          className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
            activeTab === "create"
              ? "bg-indigo-600 text-white"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Plus className="w-4 h-4" />
          Create Group
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab("join");
            setError("");
          }}
          className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
            activeTab === "join"
              ? "bg-indigo-600 text-white"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <UserPlus className="w-4 h-4" />
          Join Existing ({courseGroups.length})
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 p-3 rounded-xl bg-rose-950/60 border border-rose-800/70 text-rose-200 text-xs sm:text-sm"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {activeTab === "create" ? (
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label
              htmlFor="new-group-name"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5"
            >
              Group Name
            </label>
            <input
              id="new-group-name"
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="e.g. Team Phoenix"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <p className="text-xs text-slate-400 mt-1.5">
              You will automatically be assigned as the{" "}
              <strong className="text-amber-300">Group Leader</strong>, allowing
              you to acknowledge group assignments for your team.
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Create & Lead Group
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-3">
          {courseGroups.length === 0 ? (
            <div className="p-6 text-center rounded-xl border border-dashed border-slate-800 bg-slate-950/50">
              <Users className="w-6 h-6 text-slate-500 mx-auto mb-2" />
              <p className="text-sm text-slate-300 font-medium">
                No groups exist in this course yet.
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Switch to &ldquo;Create Group&rdquo; to start the first team.
              </p>
            </div>
          ) : (
            courseGroups.map((group) => {
              const leader = usersById.get(group.leaderId);
              const members = group.memberIds
                .map((id) => usersById.get(id)?.name)
                .filter(Boolean);

              return (
                <div
                  key={group.id}
                  className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-bold text-white">
                        {group.name}
                      </h4>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-950/80 text-amber-300 border border-amber-800/60">
                        <Crown className="w-3 h-3" />
                        Leader: {leader?.name || "Unknown"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1.5">
                      Members ({members.length}): {members.join(", ")}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleJoin(group.id)}
                    className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    Join Group
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}
    </Modal>
  );
}