// Received Notes page: demo shares until B09.3 connects the real API.
import SharedNotesPage from "@/components/dashboard/SharedNotesPage";

export const metadata = { title: "Received Notes" };

export default function ReceivedNotesPage() {
  return <SharedNotesPage direction="received" />;
}
