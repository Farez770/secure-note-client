// Sent Notes page: real encrypted note snapshots shared by this user.
import SharedNotesPage from "@/components/dashboard/SharedNotesPage";

export const metadata = { title: "Sent Notes" };

export default function SentNotesPage() {
  return <SharedNotesPage direction="sent" />;
}
