import { useParams } from "react-router-dom";

export default function ProfessorCoursePage() {
  const { courseId } = useParams();
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
      <h1 className="text-xl font-bold text-white">Course: {courseId}</h1>
    </div>
  );
}