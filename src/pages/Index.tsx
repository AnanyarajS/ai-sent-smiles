import { useState } from "react";
import EmailSidebar from "@/components/EmailSidebar";
import EmailList from "@/components/EmailList";
import EmailDetail from "@/components/EmailDetail";
import { mockEmails, Email, EmailStatus } from "@/data/emails";

const Index = () => {
  const [filter, setFilter] = useState<EmailStatus | "all">("all");
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);

  const counts = {
    all: mockEmails.length,
    new: mockEmails.filter((e) => e.status === "new").length,
    replied: mockEmails.filter((e) => e.status === "replied").length,
    received: mockEmails.filter((e) => e.status === "received").length,
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <EmailSidebar activeFilter={filter} onFilterChange={setFilter} counts={counts} />
      <EmailList emails={mockEmails} selectedId={selectedEmail?.id ?? null} onSelect={setSelectedEmail} filter={filter} />
      <EmailDetail email={selectedEmail} />
    </div>
  );
};

export default Index;
