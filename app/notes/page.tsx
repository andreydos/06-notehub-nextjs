import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from '@tanstack/react-query';
import { fetchNotes } from '@/lib/api';
import NotesClient from './Notes.client';

const NOTES_PER_PAGE = 12;

export const dynamic = 'force-dynamic';

export default async function Notes() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  await queryClient.prefetchQuery({
    queryKey: ['notes', 1, ''],
    queryFn: () =>
      fetchNotes({
        page: 1,
        perPage: NOTES_PER_PAGE,
        search: '',
      }),
  });

  const queryState = queryClient.getQueryState(['notes', 1, '']);

  if (queryState?.status === 'error') {
    throw queryState.error instanceof Error
      ? queryState.error
      : new Error('Could not fetch the list of notes.');
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <NotesClient />
    </HydrationBoundary>
  );
}
