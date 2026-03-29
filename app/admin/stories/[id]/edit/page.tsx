import { getStoryById } from '@/lib/db';
import StoryForm from '@/components/StoryForm';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';

interface Props { params: { id: string } }

export const metadata: Metadata = { title: 'Edit Story — Admin' };
export const dynamic = 'force-dynamic';

export default async function EditStoryPage({ params }: Props) {
  const id = parseInt(params.id);
  if (isNaN(id)) notFound();

  const story = await getStoryById(id);
  if (!story) notFound();

  return <StoryForm mode="edit" story={story} />;
}
