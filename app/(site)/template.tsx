import { ViewTransition } from "react";

// Templates remount on every navigation, so each page gets an enter/exit
// transition while the header and footer (in the layout) stay put.
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
