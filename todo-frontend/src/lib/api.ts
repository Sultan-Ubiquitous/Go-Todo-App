export type Todo = {
_id: string
title: string
completed: boolean
createdAt: string
}


const API_URL = 'http://localhost:8000'


export async function getTodos(): Promise<Todo[]> {
  const res = await fetch(`${API_URL}/todos`)
  if (!res.ok) throw new Error('Failed to fetch todos')

  const data = await res.json()
  return Array.isArray(data) ? data : []
}



export async function createTodo(title: string): Promise<Todo> {
const res = await fetch(`${API_URL}/todos`, {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ title, completed: false }),
})
if (!res.ok) throw new Error('Failed to create todo')
return res.json()
}


export async function updateTodo(id: string, completed: boolean) {
const res = await fetch(`${API_URL}/todos/${id}`, {
method: 'PUT',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ completed }),
})
if (!res.ok) throw new Error('Failed to update todo')
}


export async function deleteTodo(id: string) {
const res = await fetch(`${API_URL}/todos/${id}`, {
method: 'DELETE',
})
if (!res.ok) throw new Error('Failed to delete todo')
}