"use client"

import { useState } from "react";

export default function WorkingWithRemoteArrays () {
  const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
  const API = `${HTTP_SERVER}/lab5/todos`;
  const [id, setTodoId] = useState("1");
  const [newTitle, setTodoTitle] = useState("Title");
  const [newCompleted, setTodoCompleted] = useState(false);
  const [newDiscription, setTodoDiscription] = useState("Discription");
  return (
    <div>
      <h3>Working With Arrays</h3>
      
      <h4>Retrieving Arrays</h4>
      <a id="wd-retrieve-todos" href={API}>Get Todos</a>

      <h4>Retrieving an Item from an Array by ID</h4>
      <a id="wd-retrieve-todo-by-id" href={`${API}/${id}`}>
        Get Todo by ID
      </a>
      <span> </span>
      <input id="wd-todo-id" value={id}
        onChange={(e) => setTodoId( e.target.value )} 
      />

      <h4>Filtering Array Items</h4>
      <a id="wd-retrieve-completed-todos" href={`${API}?completed=true`}>
        Get Completed Todos
      </a>

      <h4>Creating new Items in an Array</h4>
      <a id="wd-create-todo" href={`${API}/create`}>Create Todo</a>

      <h4>Removing from an Array</h4>
      <a id="wd-remove-todo" href={`${API}/${id}/delete`}>
        Remove Todo with ID = {id}
      </a>
      <span> </span>
      <input id="wd-todo-id" value={id}
        onChange={(e) => setTodoId(e.target.value)} 
      />

      <h4>Updating an Item in an Array</h4>
      
      <span> </span>
      <label htmlFor="wd-todo-id">choose the id of the todo you want to update</label>
      <br />
      <input id="wd-todo-id" value={id} onChange={(e) => setTodoId(e.target.value )} />
      <br />

      <br />
      <a href={`${API}/${id}/title/${newTitle}`} id="wd-update-todo-title">
        Update Todo Title ID = {id}
      </a>
      <span> </span>
      <input value={newTitle} onChange={(e) => setTodoTitle(e.target.value)} />

      <br />
      <a href={`${API}/${id}/completed/${newCompleted}`} id="wd-update-todo-completed">
        Completed Todo ID = {id}
      </a>
      <span> </span>
      <input type="checkBox" checked={newCompleted} onChange={(e) => setTodoCompleted(e.target.checked)} />

      <br />
      <a href={`${API}/${id}/discription/${newDiscription}`} id="wd-update-todo-discription">
        Describe Todo ID = {id}
      </a>
      <span> </span>
      <input value={newDiscription} onChange={(e) => setTodoDiscription(e.target.value)} />

    </div>
  );
}