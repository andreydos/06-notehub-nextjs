'use client';

import { useCallback, useState, type ChangeEvent } from 'react';
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import axios from 'axios';
import { useDebouncedCallback } from 'use-debounce';
import ErrorMessage from '@/components/ErrorMessage/ErrorMessage';
import Loader from '@/components/Loader/Loader';
import Modal from '@/components/Modal/Modal';
import NoteForm from '@/components/NoteForm/NoteForm';
import NoteList from '@/components/NoteList/NoteList';
import Pagination from '@/components/Pagination/Pagination';
import SearchBox from '@/components/SearchBox/SearchBox';
import { createNote, deleteNote, fetchNotes } from '@/lib/api';
import type { NewNote } from '@/types/note';
import css from './NotesPage.module.css';

const NOTES_PER_PAGE = 12;
const SEARCH_DELAY = 500;

interface ApiErrorResponse {
  message?: string;
}

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    return error.response?.data?.message ?? 'Request failed. Please try again.';
  }

  return 'Something went wrong. Please try again.';
}

export default function NotesClient() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const queryClient = useQueryClient();

  const handleSearchDebounced = useDebouncedCallback((value: string) => {
    setSearch(value.trim());
    setPage(1);
  }, SEARCH_DELAY);

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value;
    setInputValue(nextValue);
    handleSearchDebounced(nextValue);
  };

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['notes', page, search],
    queryFn: () =>
      fetchNotes({
        page,
        perPage: NOTES_PER_PAGE,
        search,
      }),
    placeholderData: keepPreviousData,
  });

  const notes = data?.notes ?? [];

  const createNoteMutation = useMutation({
    mutationFn: createNote,
    onSuccess: () => {
      setPage(1);
      setIsModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ['notes'] });
    },
  });

  const deleteNoteMutation = useMutation({
    mutationFn: deleteNote,
    onSuccess: () => {
      if (notes.length <= 1 && page > 1) {
        setPage(page - 1);
      }

      queryClient.invalidateQueries({ queryKey: ['notes'] });
    },
  });

  const handleOpenModal = () => {
    createNoteMutation.reset();
    setIsModalOpen(true);
  };

  const resetCreateNote = createNoteMutation.reset;

  const handleCloseModal = useCallback(() => {
    resetCreateNote();
    setIsModalOpen(false);
  }, [resetCreateNote]);

  const handleCreateNote = (note: NewNote) => {
    createNoteMutation.mutate(note);
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
  };

  const handleDelete = (id: string) => {
    deleteNoteMutation.mutate(id);
  };

  const deletingId = deleteNoteMutation.isPending
    ? (deleteNoteMutation.variables ?? null)
    : null;

  const createErrorMessage = createNoteMutation.isError
    ? getErrorMessage(createNoteMutation.error)
    : '';

  return (
    <div className={css.app}>
      <header className={css.toolbar}>
        <SearchBox value={inputValue} onChange={handleSearchChange} />
        {data && data.totalPages > 1 && (
          <Pagination
            totalPages={data.totalPages}
            currentPage={page}
            onPageChange={handlePageChange}
          />
        )}
        <button className={css.button} type="button" onClick={handleOpenModal}>
          Create note +
        </button>
      </header>

      {isLoading && <Loader />}

      {isError && <ErrorMessage message={getErrorMessage(error)} />}

      {deleteNoteMutation.isError && (
        <ErrorMessage message={getErrorMessage(deleteNoteMutation.error)} />
      )}

      {createErrorMessage && !isModalOpen && (
        <ErrorMessage message={createErrorMessage} />
      )}

      {notes.length > 0 && (
        <NoteList
          notes={notes}
          deletingId={deletingId}
          onDelete={handleDelete}
        />
      )}

      {data && notes.length === 0 && !isLoading && !isError && (
        <p>No notes found</p>
      )}

      {isModalOpen && (
        <Modal onClose={handleCloseModal}>
          {createErrorMessage && <ErrorMessage message={createErrorMessage} />}
          <NoteForm
            onSubmit={handleCreateNote}
            onCancel={handleCloseModal}
            isSubmitting={createNoteMutation.isPending}
          />
        </Modal>
      )}
    </div>
  );
}
