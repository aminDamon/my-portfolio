"use client";

import dynamic from "next/dynamic";

// Client-only: the form restores its draft from localStorage on first render.
const SetupForm = dynamic(() => import("./SetupForm"), { ssr: false });

export default function SetupLoader() {
  return <SetupForm />;
}
