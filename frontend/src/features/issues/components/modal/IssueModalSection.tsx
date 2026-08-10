import React from "react";

export const IssueModalSection: React.FC<{
  title: string;
  children: React.ReactNode;
}> = ({ title, children }) => (
  <div className="space-y-2">
    <h4 className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant/70">
      {title}
    </h4>
    <div>{children}</div>
  </div>
);
