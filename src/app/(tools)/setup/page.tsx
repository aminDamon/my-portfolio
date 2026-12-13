import { notFound } from "next/navigation";
import SetupLoader from "@/components/setup/SetupLoader";

// Local data-entry tool: never available in a production build.
export default function SetupPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <SetupLoader />;
}
