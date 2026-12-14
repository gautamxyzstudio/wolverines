import React from "react";
import type { Metadata } from "next";
import WinterProgramForm from "@/components/registration/WinterProgramForm";

export const metadata: Metadata = {
  title: "Wolverines Winter Development Program 2026–2027 | The Wolverines Field Hockey Club",
  description:
    "Register for the Wolverines Winter Development Program 2026–2027 in Abbotsford, BC. Indoor practice, agility, and development camps for junior and youth hockey players.",
};

export default function WinterProgramPage() {
  return (
    <main className="w-full min-h-[calc(100vh-80px)] bg-white text-neutral-900 select-none">
      <WinterProgramForm />
    </main>
  );
}
