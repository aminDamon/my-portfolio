import { hash } from "@/content/tools";
import ToolPage from "../ToolPage";
import Tool from "./Hash";

export const metadata = {
  title: "SHA-256, SHA-384 & SHA-512 hash checker",
  description: hash.description,
};

export default function Page() {
  return (
    <ToolPage tool={hash}>
      <Tool />
    </ToolPage>
  );
}
