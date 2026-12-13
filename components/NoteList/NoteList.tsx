'use client';

import type { MouseEvent } from 'react';
import Link from 'next/link';
import type { Note } from '@/types/note';
import css from './NoteList.module.css';

interface NoteListProps {
  notes: Note[];
  deletingId: string | null;
  onDelete: (id: string) => void;
}

export default function NoteList({
  notes,
  deletingId,
  onDelete,
}: NoteListProps) {
  return (
    <ul className={css.list}>
      {notes.map((note) => (
        <li className={css.listItem} key={note.id}>
          <h2 className={css.title}>{note.title}</h2>
          <p className={css.content}>{note.content}</p>
          <div className={css.footer}>
            <span className={css.tag}>{note.tag}</span>
            <Link className={css.link} href={`/notes/${note.id}`}>
              View details
            </Link>
            <button
              className={css.button}
              type="button"
              disabled={deletingId === note.id}
              onClick={(event: MouseEvent<HTMLButtonElement>) => {
                event.preventDefault();
                onDelete(note.id);
              }}
            >
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
