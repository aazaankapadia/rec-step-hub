"use client";

import { useRef } from "react";

export function EditorForm({
  action,
  children,
  className,
  confirm,
}: {
  action: (formData: FormData) => void | Promise<void>;
  children: React.ReactNode;
  className?: string;
  confirm?: string;
}) {
  const sent = useRef(false);

  return (
    <form
      action={action}
      className={className}
      onSubmit={(event) => {
        if (sent.current) {
          event.preventDefault();
          return;
        }
        if (confirm && !window.confirm(confirm)) {
          event.preventDefault();
          return;
        }
        sent.current = true;
        window.setTimeout(() => {
          sent.current = false;
        }, 4000);
      }}
    >
      {children}
    </form>
  );
}
