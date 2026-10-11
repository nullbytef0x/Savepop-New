import { redirect } from "next/navigation";

export const dynamic = "force-static";

export default function AboutIndex() {
  redirect("/about/general");
}
