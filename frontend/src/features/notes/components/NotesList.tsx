'use client'

import { useMemo } from 'react'
import { where } from 'firebase/firestore'
import { useCollection } from '@/hooks/useFirestore'
import { useAuth } from '@/hooks/useAuth'
import { getNotesCollection } from '@/lib/firebase/firestore'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { EmptyState } from '@/components/shared/EmptyState'

export function NotesList() {
  const { user } = useAuth()
  const uid = user?.uid ?? ''

  // useCollection re-subscribes only when the collection reference changes identity, and
  // ignores its query constraints. So this reference has to be stable across renders (or the
  // listener is rebuilt every render and never delivers anything past its first snapshot) yet
  // change when uid does (or the listener keeps querying the signed-out uid). uid is therefore
  // a deliberate resubscribe key, not a value the factory reads.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const notesCollection = useMemo(() => getNotesCollection(), [uid])

  const { data: notes, loading } = useCollection(notesCollection, where('uid', '==', uid))

  if (loading) return <LoadingSpinner />
  if (notes.length === 0) return <EmptyState title="No notes yet" />

  return (
    <ul className="space-y-2">
      {notes.map((note) => (
        <li key={note.id} className="rounded-lg border p-4">
          <h3 className="font-medium">{note.title}</h3>
          <p className="text-sm text-zinc-500">{note.body}</p>
        </li>
      ))}
    </ul>
  )
}
