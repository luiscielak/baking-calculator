import { redirect } from "next/navigation";

// Preserve old bookmarks while removing the separate General section.
export default function GeneralPage() {
  redirect("/#pizza-calculator");
}
