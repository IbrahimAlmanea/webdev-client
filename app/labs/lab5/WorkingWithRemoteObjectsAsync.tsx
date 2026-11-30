"use client";

import { useState } from "react";
import * as client from "./client";
import { useEffect } from "react";



export default function WorkingWithRemoteObjectsAsync() {

  const [assignment, setAssignment] = useState({
    title: "",
  });

  const fetchAssignment = async () => {
    setAssignment(await client.fetchAssignment());
  };
  const updateTitle = async () => {
    setAssignment(await client.updateTitle(assignment.title));
  };
  useEffect(() => { fetchAssignment(); }, []);


  return (
    <div>
      <h4>WorkingWithRemoteObjectsAsync</h4>
      <h5>Assignment</h5>

      <input
        value={assignment.title}
        onChange={(e) => setAssignment({ ...assignment, title: e.target.value })} 
      />
      
      <br /><br />
      <button type="button" onClick={updateTitle}>update Title</button>
      
      <br /><br />
      {JSON.stringify(assignment, null, 2)}

    </div>
  )
}