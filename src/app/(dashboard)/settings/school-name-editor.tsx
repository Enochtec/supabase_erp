"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateSchoolName } from "@/actions/settings";

export function SchoolNameEditor({ currentName }: { currentName: string }) {
  const { update } = useSession();
  const [name, setName] = useState(currentName);
  const [status, setStatus] = useState<"idle" | "saving" | "success" | "error">("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("saving");
    setError("");

    const result = await updateSchoolName(name);
    if (!result.success) {
      setError(result.error ?? "Failed to update");
      setStatus("error");
      return;
    }

    await update({ schoolName: result.name });
    setName(result.name!);
    setStatus("success");
    setTimeout(() => setStatus("idle"), 2000);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <Input
        value={name}
        onChange={(e) => { setName(e.target.value); setStatus("idle"); }}
        placeholder="Enter school name"
        maxLength={100}
        disabled={status === "saving"}
      />
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button
        type="submit"
        disabled={status === "saving" || name.trim() === currentName || name.trim().length < 2}
        className="self-start"
      >
        {status === "saving" ? "Saving…" : status === "success" ? "Saved!" : "Save"}
      </Button>
    </form>
  );
}
