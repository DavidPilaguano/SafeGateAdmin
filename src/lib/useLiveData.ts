import { collection, onSnapshot, type DocumentData } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { db } from './firebase'

export function useLiveCollection<T extends { id: string }>(collectionName: string) {
  const [data, setData] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    return onSnapshot(
      collection(db, collectionName),
      (snapshot) => {
        setData(
          snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as T),
        )
        setLoading(false)
        setError('')
      },
      () => {
        setError(`No se pudo cargar ${collectionName.replaceAll('_', ' ')}.`)
        setLoading(false)
      },
    )
  }, [collectionName])

  return { data, loading, error }
}

export function documentData<T>(data: DocumentData, id: string) {
  return { id, ...data } as T
}
