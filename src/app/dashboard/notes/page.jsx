// My Notes page: placeholder for the user's encrypted notes list.
import Placeholder from "@/components/dashboard/Placeholder";

export const metadata = { title: "My Notes" };

export default function NotesPage() {
  return (
    <Placeholder
      title="My Notes"
      description="Create and manage your encrypted notes here."
    />
  );
}
