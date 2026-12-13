import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from '@tanstack/react-query';
import { fetchNoteById } from '@/lib/api';
import NoteDetailsClient from '../NoteDetails.client';

interface NoteDetailsProps {
  params: Promise<{ id: string }>;
}

export const dynamic = 'force-dynamic';

export default async function NoteDetails({ params }: NoteDetailsProps) {
  const { id } = await params;
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  await queryClient.prefetchQuery({
    queryKey: ['note', id],
    queryFn: () => fetchNoteById(id),
  });

  const queryState = queryClient.getQueryState(['note', id]);

  if (queryState?.status === 'error') {
    throw queryState.error instanceof Error
      ? queryState.error
      : new Error('Could not fetch note details.');
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <NoteDetailsClient />
    </HydrationBoundary>
  );
}
