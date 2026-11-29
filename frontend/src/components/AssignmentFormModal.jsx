import { useState, useEffect } from "react";
import { Calendar, Link as LinkIcon, User, Users, AlertCircle } from "lucide-react";
import Modal from "./Modal";
import { getDefaultDeadlineInput } from "../utils/dateUtils";

export default function AssignmentFormModal({
  isOpen,
  onClose,
  onSave,
  courseId,
  initialAssignment = null,
}) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    deadline: "",
    oneDriveLink: "",
    submissionType: "Individual",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;

    if (initialAssignment) {
      setForm({
        title: initialAssignment.title || "",
        description: initialAssignment.description || "",
        deadline: initialAssignment.deadline || getDefaultDeadlineInput(5),
        oneDriveLink: initialAssignment.oneDriveLink || "",
        submissionType: initialAssignment.submissionType || "Individual",
      });
    } else {
      setForm({
        title: "",
        description: "",
        deadline: getDefaultDeadlineInput(5),
        oneDriveLink: "https://onedrive.live.com/",
        submissionType: "Individual",
      });
    }
    setErrors({});
  }, [isOpen, initialAssignment]);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: "" }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.title.trim() || form.title.trim().length < 3) {
      nextErrors.title = "Title must be at least 3 characters.";
    }
    if (!form.description.trim() || form.description.trim().length < 10) {
      nextErrors.description = "Description must be at least 10 characters.";
    }
    if (!form.deadline) {
      nextErrors.deadline = "Please select a deadline date and time.";
    }
    if (!form.oneDriveLink.trim()) {
      nextErrors.oneDriveLink = "OneDrive link is required.";
    } else {
      try {
        const parsed = new URL(form.oneDriveLink.trim());
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          nextErrors.oneDriveLink = "Link must start with http:// or https://.";
        }
      } catch {
        nextErrors.oneDriveLink = "Please enter a valid URL (e.g. https://onedrive.live.com/...).";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSave({
      id: initialAssignment ? initialAssignment.id : undefined,
      courseId,
      title: form.title.trim(),
      description: form.description.trim(),
      deadline: form.deadline,
      oneDriveLink: form.oneDriveLink.trim(),
      submissionType: form.submissionType,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialAssignment ? "Edit Assignment" : "Create New Assignment"}
      subtitle={
        initialAssignment
          ? "Update assignment details, deadline, or submission link."
          : "Publish a new individual or group assignment for this course."
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Title */}
        <div>
          <label
            htmlFor="asg-title"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5"
          >
            Assignment Title
          </label>
          <input
            id="asg-title"
            type="text"
            value={form.title}
            onChange={(e) => updateField("title", e.target.value)}
            placeholder="e.g. GraphQL Schema & Resolver Lab"
            className={`w-full bg-slate-950 border rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
              errors.title ? "border-rose-500" : "border-slate-700"
            }`}
          />
          {errors.title && (
            <p className="text-xs text-rose-400 mt-1 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {errors.title}
            </p>
          )}
        </div>

        {/* Description */}
        <div>
          <label
            htmlFor="asg-description"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5"
          >
            Description
          </label>
          <textarea
            id="asg-description"
            rows={3}
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
            placeholder="Outline deliverables, formatting instructions, and grading focus..."
            className={`w-full bg-slate-950 border rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
              errors.description ? "border-rose-500" : "border-slate-700"
            }`}
          />
          {errors.description && (
            <p className="text-xs text-rose-400 mt-1 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {errors.description}
            </p>
          )}
        </div>

        {/* Deadline (Date & Time) + OneDrive Link */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="asg-deadline"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5"
            >
              Deadline (Date & Time)
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="asg-deadline"
                type="datetime-local"
                value={form.deadline}
                onChange={(e) => updateField("deadline", e.target.value)}
                className={`w-full bg-slate-950 border rounded-lg pl-9 pr-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  errors.deadline ? "border-rose-500" : "border-slate-700"
                }`}
              />
            </div>
            {errors.deadline && (
              <p className="text-xs text-rose-400 mt-1">{errors.deadline}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="asg-onedrive"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5"
            >
              OneDrive Submission Link
            </label>
            <div className="relative">
              <LinkIcon className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="asg-onedrive"
                type="url"
                value={form.oneDriveLink}
                onChange={(e) => updateField("oneDriveLink", e.target.value)}
                placeholder="https://onedrive.live.com/..."
                className={`w-full bg-slate-950 border rounded-lg pl-9 pr-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  errors.oneDriveLink ? "border-rose-500" : "border-slate-700"
                }`}
              />
            </div>
            {errors.oneDriveLink && (
              <p className="text-xs text-rose-400 mt-1">{errors.oneDriveLink}</p>
            )}
          </div>
        </div>

        {/* Submission Type */}
        <div>
          <span className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
            Submission Type
          </span>
          <div className="grid grid-cols-2 gap-3">
            {[
              {
                value: "Individual",
                label: "Individual",
                desc: "Each student acknowledges separately",
                icon: User,
              },
              {
                value: "Group",
                label: "Group",
                desc: "Group leader acknowledges for team",
                icon: Users,
              },
            ].map((option) => {
              const Icon = option.icon;
              const active = form.submissionType === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => updateField("submissionType", option.value)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? "bg-indigo-600/20 border-indigo-500 text-white"
                      : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 mb-1.5 ${
                      active ? "text-indigo-400" : "text-slate-500"
                    }`}
                  />
                  <span className="block text-sm font-semibold">
                    {option.label}
                  </span>
                  <span className="block text-[11px] text-slate-400 mt-0.5 leading-snug">
                    {option.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors shadow-sm cursor-pointer"
          >
            {initialAssignment ? "Save Changes" : "Publish Assignment"}
          </button>
        </div>
      </form>
    </Modal>
  );
}