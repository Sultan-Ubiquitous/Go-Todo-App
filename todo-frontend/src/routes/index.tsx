import { createFileRoute } from '@tanstack/react-router'
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { useState } from 'react'
import {
  createTodo,
  deleteTodo,
  getTodos,
  updateTodo,
  type Todo,
} from '../lib/api'

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  const [title, setTitle] = useState('')
  const queryClient = useQueryClient()

  /* ---------------- QUERY ---------------- */
  const {
    data: todos,
    isLoading,
    isError,
    error,
  } = useQuery<Todo[]>({
    queryKey: ['todos'],
    queryFn: getTodos,
    initialData: [],
    select: (data) => (Array.isArray(data) ? data : []),
  })

  /* ---------------- CREATE ---------------- */
  const createMutation = useMutation({
    mutationFn: createTodo,
    onSuccess: () => {
      setTitle('')
      queryClient.invalidateQueries({ queryKey: ['todos'] })
    },
  })

  /* ---------------- TOGGLE ---------------- */
  const toggleMutation = useMutation({
    mutationFn: ({
      id,
      completed,
    }: {
      id: string
      completed: boolean
    }) => updateTodo(id, completed),

    onMutate: async ({ id, completed }) => {
      await queryClient.cancelQueries({ queryKey: ['todos'] })
      const prev = queryClient.getQueryData<Todo[]>(['todos'])

      queryClient.setQueryData<Todo[]>(['todos'], (old) => {
        if (!Array.isArray(old)) return []
        return old.map((t) =>
          t._id === id ? { ...t, completed } : t
        )
      })

      return { prev }
    },

    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) {
        queryClient.setQueryData(['todos'], ctx.prev)
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] })
    },
  })

  /* ---------------- DELETE ---------------- */
  const deleteMutation = useMutation({
    mutationFn: deleteTodo,

    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: ['todos'] })
      const prev = queryClient.getQueryData<Todo[]>(['todos'])

      queryClient.setQueryData<Todo[]>(['todos'], (old) => {
        if (!Array.isArray(old)) return []
        return old.filter((t) => t._id !== id)
      })

      return { prev }
    },

    onError: (_err, _id, ctx) => {
      if (ctx?.prev) {
        queryClient.setQueryData(['todos'], ctx.prev)
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] })
    },
  })

  /* ---------------- RENDER ---------------- */
  return (
    <main className="mx-auto max-w-xl px-6 py-16 text-slate-100">
      <h1 className="mb-10 text-4xl font-semibold tracking-tight">
        Todos
      </h1>

      {/* Create */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!title.trim() || createMutation.isPending) return
          createMutation.mutate(title.trim())
        }}
        className="mb-10 flex gap-3"
      >
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to be done?"
          className="
            flex-1 rounded-lg
            border border-slate-700
            bg-slate-900
            px-4 py-2
            text-slate-100
            placeholder:text-slate-500
            outline-none
            focus:border-indigo-400
            focus:ring-1 focus:ring-indigo-400
          "
        />

        <button
          type="submit"
          disabled={createMutation.isPending}
          className="
            rounded-lg bg-indigo-500
            px-5 py-2 font-medium text-white
            hover:bg-indigo-400
            disabled:opacity-40
          "
        >
          Add
        </button>
      </form>

      {/* States */}
      {isLoading && (
        <p className="text-slate-400">Loading todos…</p>
      )}

      {isError && (
        <p className="text-red-400">
          {(error as Error).message}
        </p>
      )}

      {/* List */}
      <ul className="space-y-3">
        {Array.isArray(todos) &&
          todos.map((todo) => (
            <li
              key={todo._id}
              className="
                flex items-center justify-between
                rounded-lg
                border border-slate-800
                bg-slate-900
                px-4 py-3
              "
            >
              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={todo.completed}
                  disabled={toggleMutation.isPending}
                  onChange={() =>
                    toggleMutation.mutate({
                      id: todo._id,
                      completed: !todo.completed,
                    })
                  }
                  className="h-4 w-4 accent-indigo-400"
                />

                <span
                  className={
                    todo.completed
                      ? 'line-through text-slate-500'
                      : 'text-slate-100'
                  }
                >
                  {todo.title}
                </span>
              </label>

              <button
                onClick={() =>
                  deleteMutation.mutate(todo._id)
                }
                disabled={deleteMutation.isPending}
                className="text-sm text-slate-400 hover:text-red-400"
              >
                Delete
              </button>
            </li>
          ))}

        {!isLoading && todos.length === 0 && (
          <p className="text-slate-500">
            No todos yet.
          </p>
        )}
      </ul>
    </main>
  )
}
