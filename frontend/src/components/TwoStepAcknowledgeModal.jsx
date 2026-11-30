import { useState } from "react";
import { AlertTriangle, CheckCircle2, ExternalLink, Users } from "lucide-react";
import Modal from "./Modal";

function TwoStepAcknowledgeBody({ assignment, group, onClose, onConfirm }) {
  const [step, setStep] = useState(1);
  const isGroup = assignment.submissionType === "Group";

  const handleFinalConfirm = () => {
    onConfirm(assignment);
    onClose();
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      maxWidth="max-w-md"
      title={step === 1 ? "Acknowledge Submission" : "Final Confirmation"}
      subtitle={`Step ${step} of 2`}
    >
      {step === 1 ? (
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <p className="text-sm font-semibold text-white">{assignment.title}</p>
            {isGroup && group && (
              <p className="inline-flex items-center gap-1.5 text-xs text-sky-300 font-medium">
                <Users className="w-3.5 h-3.5" />
                Submitting on behalf of group: <strong>{group.name}</strong>
              </p>
            )}
            <div>
              <a
                href={assignment.oneDriveLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 underline underline-offset-2"
              >
                Verify OneDrive upload folder
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">
            {isGroup
              ? `As the group leader of "${group?.name}", confirm that your team has uploaded the completed files to the OneDrive link above.`
              : "Confirm that you have uploaded your completed assignment files to the OneDrive link above."}
          </p>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              Yes, I have submitted
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-950/40 border border-amber-800/60 text-amber-200 text-sm">
            <AlertTriangle className="w-5 h-5 shrink-0 text-amber-400 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold text-amber-100">
                This acknowledgement is permanent
              </p>
              <p className="text-xs text-amber-200/90 leading-relaxed">
                {isGroup
                  ? `Once confirmed, your timestamp will be recorded and every member of "${group?.name}" will see this assignment as acknowledged by you.`
                  : "Once confirmed, your submission timestamp will be recorded and cannot be undone."}
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
            >
              Go Back
            </button>
            <button
              type="button"
              onClick={handleFinalConfirm}
              className="px-4 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors cursor-pointer"
            >
              Confirm Final Submission
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}

export default function TwoStepAcknowledgeModal({
  isOpen,
  assignment,
  group,
  onClose,
  onConfirm,
}) {
  if (!isOpen || !assignment) return null;

  return (
    <TwoStepAcknowledgeBody
      key={assignment.id}
      assignment={assignment}
      group={group}
      onClose={onClose}
      onConfirm={onConfirm}
    />
  );
}