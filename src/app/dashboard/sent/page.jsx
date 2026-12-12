// Sent Notes page: simulated shares sent from My Notes.
import SharedNotesPage from "@/components/dashboard/SharedNotesPage";

export const metadata = { title: "Sent Notes" };

export default function SentNotesPage() {
  return <SharedNotesPage direction="sent" />;
}
