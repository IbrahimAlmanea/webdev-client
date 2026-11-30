"use client";

import { useState } from "react";
import * as client from "./client";
import { useEffect } from "react";
import { FaTrash } from "react-icons/fa6";
import { FaPlusCircle } from "react-icons/fa";
import { TiDelete } from "react-icons/ti";

export default function WorkingWithRemoteArraysAsync() {

  const [todos, setTodos] = useState([{id: 1, title: "", completed: false}]);
  const fetchTodos = async () => {
    setTodos(await client.fetchTodos());
  };

  useEffect(() => { fetchTodos(); }, []);

  const [id, setTodoId] = useState("1");
    const removeTodo = async (id: string) => {
      let intID = parseInt(id)
    setTodos(await client.removeTodo(intID));
  };

  const deleteTodo = async (id: string) => {
    let intID = parseInt(id)
    await client.deleteTodo(intID);
    setTodos(todos.filter((t) => t.id !== intID));
  };

  const createNewTodo = async () => {
    setTodos(await client.createNewTodo());
  };

  const postNewTodo = async () => {
    const newTodo = await client.postNewTodo({
      title: "New Posted Todo",
      completed: false,
    });
    setTodos([...todos, newTodo]);
  };

  // const editTodo = (todo) => {
  //   setTodos(todos.map((t) => (t.id === todo.id ? { ...todo, editing: true } : t)));
  // };
  // const updateTodo = async (todo) => {
  //   await client.updateTodo(todo);
  //   setTodos(todos.map((t) => (t.id === todo.id ? todo : t)));
  // };

  return (
    <div>
      <h4>WorkingWithRemoteArraysAsync</h4>
      {todos.map((todo) => (
        <li key={todo.id}>
          <input type="checkbox" defaultChecked={todo.completed} />
          <span className={todo.completed ? "line-through" : ""}>{todo.title}</span>
        </li>
      ))}

      <br /> 
      <label htmlFor="wd-todo-id">id to delete </label>
      <input id="wd-todo-id" value={id}
        onChange={(e) => setTodoId(e.target.value)} 
      />

      <br />
      <span>delete todo GET </span>
      <FaTrash onClick={() => removeTodo(id)} id="wd-remove-todo" />
      
      <br />
      <span>delete todo DELETE </span>
      <TiDelete onClick={() => deleteTodo(id)} id="wd-delete-todo" />
      
      <br />
      <span>create todo GET </span>
      <FaPlusCircle onClick={createNewTodo} id="wd-create-todo"/>

      <br />
      <span>create todo POST </span>
      <FaPlusCircle onClick={postNewTodo} id="wd-post-todo" />

      {/* <br />
      <FaPencilAlt onClick={() => editTodo(todo)} className="cursor-pointer text-blue-600" />
      <input 
        type="checkbox" 
        checked={todo.completed}
        onChange={(e) => updateTodo({ ...todo, completed: e.target.checked })} 
        /> */}

      <br /><br />
      {JSON.stringify(todos)}
    </div>
  );
}