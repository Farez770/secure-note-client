// Received Notes page: real encrypted notes shared with this user.
import SharedNotesPage from "@/components/dashboard/SharedNotesPage";

export const metadata = { title: "Received Notes" };

export default function ReceivedNotesPage() {
  return <SharedNotesPage direction="received" />;
}
