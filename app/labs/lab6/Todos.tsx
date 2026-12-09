"use client";

import axios from "axios";
import { useEffect, useState } from "react";

type Todo = {
  _id: string;
  title: string;
  description?: string;
  completed?: boolean;
};

const TODOS_API = `${process.env.NEXT_PUBLIC_HTTP_SERVER}/lab6/todos`;

export default function Todos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("Learn Mongoose");
  const [showCompleted, setShowCompleted] = useState(false);
  const [selectedTodo, setSelectedTodo] = useState<Todo | null>(null);

  async function loadTodos(completedOnly = showCompleted) {
    const url = completedOnly ? `${TODOS_API}/completed` : TODOS_API;
    const { data } = await axios.get<Todo[]>(url);
    setTodos(data);
  }

  useEffect(() => {
    void axios.get<Todo[]>(TODOS_API).then(({ data }) => setTodos(data));
  }, []);

  async function createTodo() {
    await axios.post<Todo>(TODOS_API, { title, description: "", completed: false });
    await loadTodos();
  }

  async function updateTodo(todo: Todo) {
    const { data } = await axios.put<Todo>(`${TODOS_API}/${todo._id}`, todo);
    await loadTodos();
    if (selectedTodo?._id === todo._id) {
      setSelectedTodo(data);
    }
  }

  async function deleteTodo(todo: Todo) {
    await axios.delete(`${TODOS_API}/${todo._id}`);
    await loadTodos();
    if (selectedTodo?._id === todo._id) {
      setSelectedTodo(null);
    }
  }

  async function findTodoById(id: string) {
    const { data } = await axios.get<Todo>(`${TODOS_API}/${id}`);
    setSelectedTodo(data);
  }

  function findAllTodos() {
    setShowCompleted(false);
    void loadTodos(false);
  }

  function findCompletedTodos() {
    setShowCompleted(true);
    void loadTodos(true);
  }

  return (
    <div>
      <h3>Lab 6 todos (Mongoose CRUD)</h3>
      <div>
        <button
          type="button"
          onClick={findAllTodos}
        >
          Find all
        </button>
        <button
          type="button"
          onClick={findCompletedTodos}
        >
          Find completed
        </button>
        <button
          type="button"
          onClick={() => void createTodo()}
        >
          Create
        </button>
      </div>
      <input
        aria-label="Todo title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />
      <p>Retrieved {todos.length} todos</p>
      <div>
        {todos.map((todo) => (
          <div
            key={todo._id}
          >
            <input
              type="checkbox"
              aria-label={`Mark ${todo.title} completed`}
              checked={todo.completed}
              onChange={(event) =>
                void updateTodo({ ...todo, completed : event.target.checked })
              }
            />
            <span>
              {todo.completed ? <s>{todo.title}</s> : todo.title}
            </span>
            <button
              type="button"
              onClick={() => void findTodoById(todo._id)}
            >
              By id
            </button>
            <button
              type="button"
              onClick={() => void deleteTodo(todo)}
            >
              Delete
            </button>
          </div>
        ))}
      </div>
      {selectedTodo && (
        <pre>
          {JSON.stringify(selectedTodo)}
        </pre>
      )}
    </div>
  );
}