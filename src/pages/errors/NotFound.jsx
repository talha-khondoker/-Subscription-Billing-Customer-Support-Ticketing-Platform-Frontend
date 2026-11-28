import { Link } from "react-router-dom";
import { ArrowLeft, FileQuestion } from "lucide-react";
import { Button } from "../../components/ui";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-xl border border-[#E2E8F0] bg-white p-8 text-center shadow-xs">
        <div className="size-12 rounded-full bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mx-auto mb-4">
          <FileQuestion className="size-6" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Page not found</h1>
        <p className="text-sm text-[#64748B] mt-2">
          The page you are looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/dashboard">
            <Button size="sm" leftIcon={<ArrowLeft className="size-4" />}>
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
