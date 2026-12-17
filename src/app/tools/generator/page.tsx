import { generator } from "@/content/tools";
import ToolPage from "../ToolPage";
import Tool from "./Generator";

export const metadata = {
  title: "Token, secret key & password generator",
  description: generator.description,
};

export default function Page() {
  return (
    <ToolPage tool={generator}>
      <Tool />
    </ToolPage>
  );
}
