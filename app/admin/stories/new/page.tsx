import StoryForm from '@/components/StoryForm';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'New Story — Admin' };

export default function NewStoryPage() {
  return <StoryForm mode="create" />;
}
