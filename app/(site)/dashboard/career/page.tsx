import { redirect } from "next/navigation";

/** Medals moved to /dashboard/medals (general medals plus each faction's and nation's own). Old links land there. */
export default function CareerMoved() {
  redirect("/dashboard/medals");
}
