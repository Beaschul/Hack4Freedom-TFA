import type { ReactNode } from "react";

export default function Title({ children }: { children: ReactNode }) {
  return (
    <div className="app-title-bar">
      <h1 className="app-title">{children}</h1>
    </div>
  );
}
