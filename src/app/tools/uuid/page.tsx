import { uuid } from "@/content/tools";
import ToolPage from "../ToolPage";
import Tool from "./Uuid";

export const metadata = {
  title: "Bulk UUID v4 generator",
  description: uuid.description,
};

export default function Page() {
  return (
    <ToolPage tool={uuid}>
      <Tool />
    </ToolPage>
  );
}
