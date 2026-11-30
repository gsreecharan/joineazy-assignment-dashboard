import { Users, Crown, Plus, UserPlus } from "lucide-react";

export default function CourseGroupBanner({
  group,
  currentUserId,
  usersById,
  availableGroupCount,
  onOpenGroupModal,
}) {
  if (!group) {
    return (
      <section className="bg-amber-950/25 border border-amber-800/60 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-xl bg-amber-950/80 border border-amber-700/60 flex items-center justify-center text-amber-400 shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-amber-100">
              No Course Group Yet
            </h2>
            <p className="text-xs sm:text-sm text-amber-200/80 mt-0.5 leading-relaxed">
              Create a new group (you become leader) or join one of the{" "}
              {availableGroupCount} existing group
              {availableGroupCount === 1 ? "" : "s"} to submit group assignments.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenGroupModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs sm:text-sm font-semibold transition-colors shadow-sm cursor-pointer shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          Create or Join Group
        </button>
      </section>
    );
  }

  const leader = usersById.get(group.leaderId);
  const isLeader = group.leaderId === currentUserId;
  const members = group.memberIds
    .map((id) => usersById.get(id))
    .filter(Boolean);

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-lg bg-sky-950/80 text-sky-300 border border-sky-800/70">
              <Users className="w-3.5 h-3.5" />
              Your Group: {group.name}
            </span>

            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-950/70 text-amber-300 border border-amber-800/60">
              <Crown className="w-3.5 h-3.5" />
              Leader: {leader?.name || "Unknown"}
              {isLeader ? " (You)" : ""}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs text-slate-400 font-medium">
              Members ({members.length}):
            </span>
            {members.map((member) => {
              const memberIsLeader = member.id === group.leaderId;
              return (
                <span
                  key={member.id}
                  className={`inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full border ${
                    memberIsLeader
                      ? "bg-amber-950/40 text-amber-200 border-amber-800/50"
                      : "bg-slate-950 text-slate-300 border-slate-800"
                  }`}
                >
                  {memberIsLeader && <Crown className="w-3 h-3 text-amber-400" />}
                  {member.name}
                  {member.id === currentUserId ? " (You)" : ""}
                </span>
              );
            })}
          </div>
        </div>

        <div className="text-xs text-slate-400 bg-slate-950/70 border border-slate-800 rounded-xl px-3.5 py-2.5 max-w-xs">
          {isLeader ? (
            <span className="text-emerald-300 font-medium">
              You are the Group Leader. You can acknowledge group assignments for
              all members.
            </span>
          ) : (
            <span>
              Only <strong className="text-slate-200">{leader?.name}</strong>{" "}
              can acknowledge group assignments for this team.
            </span>
          )}
        </div>
      </div>
    </section>
  );
}