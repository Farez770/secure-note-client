// Received Notes page: simulated shares received from other people.
import SharedNotesPage from "@/components/dashboard/SharedNotesPage";

export const metadata = { title: "Received Notes" };

export default function ReceivedNotesPage() {
  return <SharedNotesPage direction="received" />;
}
