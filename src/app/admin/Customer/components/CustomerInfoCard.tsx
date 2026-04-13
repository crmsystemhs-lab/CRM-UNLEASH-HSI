import React from "react";

export type CustomerInfoCardProps = {
  name: string;
  customerId: string;
  contact: string;
  channel: string;
  channelIcon: React.ReactNode;
};

export const CustomerInfoCard: React.FC<CustomerInfoCardProps> = ({ name, customerId, contact, channel, channelIcon }) => (
  <div className="rounded-2xl shadow-lg bg-gradient-to-br from-[#e6ecf5] to-[#c4a8ff]/30 dark:from-[#23243a] dark:to-[#18122B] px-8 py-7 flex flex-col gap-6 mb-8 border border-[#c4a8ff]/30 dark:border-[#23243a]">
    <div className="flex items-center gap-4">
      <div className="flex items-center justify-center w-14 h-14 rounded-full bg-[#c4a8ff]/40 dark:bg-[#23243a] shadow-inner">
        {channelIcon}
      </div>
      <div>
        <div className="text-2xl font-extrabold text-[#18122B] dark:text-white leading-tight">{name}</div>
        <div className="text-xs text-[#6b7f6e] dark:text-[#b8b8ff] font-medium">{channel}</div>
      </div>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
      <div className="bg-white/80 dark:bg-[#23243a]/60 rounded-lg py-4 px-2 shadow-sm flex flex-col items-center">
        <span className="text-xs font-semibold text-[#29406a] dark:text-[#c4a8ff] mb-1">Customer ID</span>
        <span className="text-base font-bold text-[#18122B] dark:text-[#e2d4ff]">{customerId}</span>
      </div>
      <div className="bg-white/80 dark:bg-[#23243a]/60 rounded-lg py-4 px-2 shadow-sm flex flex-col items-center">
        <span className="text-xs font-semibold text-[#29406a] dark:text-[#c4a8ff] mb-1">Contact</span>
        <span className="text-base font-bold text-[#18122B] dark:text-[#e2d4ff]">{contact}</span>
      </div>
      <div className="bg-white/80 dark:bg-[#23243a]/60 rounded-lg py-4 px-2 shadow-sm flex flex-col items-center">
        <span className="text-xs font-semibold text-[#29406a] dark:text-[#c4a8ff] mb-1">Channel</span>
        <span className="flex items-center gap-2 text-base font-bold text-[#18122B] dark:text-[#e2d4ff]">{channelIcon}{channel}</span>
      </div>
    </div>
  </div>
);
