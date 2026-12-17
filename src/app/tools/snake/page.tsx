import { snake } from "@/content/tools";
import Snake from "./Snake";

export const metadata = { title: "Grid Bite — Play Snake", description: snake.description };

export default function Page() {
  return <Snake />;
}
