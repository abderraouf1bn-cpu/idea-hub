import IdeaForm from "@/components/IdeaForm";
import { CATEGORIES } from "@/lib/validators";

export default function ProposePage() {
  return (
    <div className="mx-auto mt-10 max-w-2xl">
      <h1 className="mb-1 text-2xl font-bold">Propose an idea</h1>
      <p className="mb-6 text-gray-600">
        Your idea will be reviewed by the admin before it appears on the feed.
      </p>
      <IdeaForm categories={CATEGORIES} />
    </div>
  );
}