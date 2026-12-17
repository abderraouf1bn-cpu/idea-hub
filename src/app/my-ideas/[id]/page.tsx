import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getIdeaById } from "@/services/ideas";
import IdeaForm from "@/components/IdeaForm";
import { CATEGORIES } from "@/lib/validators";

export default async function EditIdeaPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) redirect("/login");

  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();

  const idea = await getIdeaById(id);
  if (!idea || idea.user_id !== session.id || idea.status === "archived") notFound();

  return (
    <div className="mx-auto mt-10 max-w-2xl">
      <h1 className="mb-1 text-2xl font-bold">Edit idea</h1>
      <p className="mb-6 text-gray-600">
        Saving sends the idea back to review, and it stays hidden from the feed until approved.
      </p>
      {idea.status === "rejected" && idea.rejection_reason && (
        <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
          <b>Rejection reason:</b> {idea.rejection_reason}
        </p>
      )}
      <IdeaForm
        categories={CATEGORIES}
        idea={{ id: idea.id, title: idea.title, description: idea.description, category: idea.category }}
      />
    </div>
  );
}