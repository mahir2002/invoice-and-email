import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";
import { User } from "@/lib/auth";

interface DashboardClientProps {
  user: User;
}

const DashboardClient = ({ user }: DashboardClientProps) => {
  return (
    <div>
      <h2 className="text-lg font-medium text-gray-900 mb-4">Your Applications</h2>
      <Link href="/autoflow" className="block">
        <div className="bg-black text-white rounded-lg p-6 hover:bg-black/90 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 bg-white/10 rounded-lg flex items-center justify-center">
                <span className="font-bold text-white">AF</span>
              </div>
              <h3 className="text-lg font-semibold text-white">AutoFlow</h3>
            </div>
            <ArrowRight className="h-5 w-5 text-white/70" />
          </div>
          <p className="text-sm text-white/70">
            Complete invoice and email automation platform with AI assistance
          </p>
        </div>
      </Link>
    </div>
  );
};

export default DashboardClient; 