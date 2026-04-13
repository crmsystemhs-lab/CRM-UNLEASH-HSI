import React from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export type AgentsHeaderProps = {
  onAddUser: () => void;
};

export const AgentsHeader: React.FC<AgentsHeaderProps> = ({ onAddUser }) => (
  <div className="flex justify-between items-center px-8 pt-8 pb-4   mx-auto">
    <div>
      <h1 className="text-3xl font-extrabold tracking-tight mb-1">Users</h1>
      <p className="text-[#4b4b4b] dark:text-[#9d8fc4] text-sm">Manage Users</p>
    </div>
    <Button
      className="bg-[#29406a] hover:bg-[#1F427A] dark:bg-[#393053] dark:hover:bg-[#4a3f6b] text-white w-43 h-12.25 rounded-[10px] text-[16px] font-bold transition-colors"
      onClick={onAddUser}
    >
      <Plus className="mr-2 h-4 w-4" />
      Add User
    </Button>
  </div>
);