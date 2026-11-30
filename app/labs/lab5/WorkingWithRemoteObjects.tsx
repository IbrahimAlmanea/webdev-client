"use client"

import { useState } from "react";

export default function WorkingWithRemoteObjects() {
  const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;

  const [assignment, setAssignment] = useState({
        id: 1, title: "NodeJS Assignment",
        description: "Create a NodeJS server with ExpressJS",
        due: "2021-10-10", completed: false, score: 0,
      });

  const [module, setModuleObject] = useState({
    id: "CS5610",
    name: "Web Development",
    description: "Learn full-stack web application development",
    course: "CS5610",
  });

  const ASSIGNMENT_API_URL = `${HTTP_SERVER}/lab5/assignment`;
  const MODULE_API_URL = `${HTTP_SERVER}/lab5/module`;
  return (
    <div>
      <h4>Retrieving Objects</h4>
      <a id="wd-retrieve-assignments"
        className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
        href={`${HTTP_SERVER}/lab5/assignment`}>
        Get Assignment
      </a>

      <h4>Retrieving Properties</h4>
      <a id="wd-retrieve-assignment-title"
        href={`${HTTP_SERVER}/lab5/assignment/title`}>
        Get Title
      </a>

      <h4>Modifying Objects in a Server</h4>

      <input id="wd-assignment-title" value={assignment.title}
        onChange={(e) => setAssignment({ ...assignment, title: e.target.value })} 
      />
      <span> </span>
      <a id="wd-update-assignment-title"
        href={`${ASSIGNMENT_API_URL}/title/${assignment.title}`}
      >
        Update Title
      </a>

      <br />
      <input id="wd-assignment-score" type="number" value={assignment.score}
        onChange={(e) => setAssignment({ ...assignment, score: Number(e.target.value) })}
      />
      <span> </span>
      <a id="wd-update-assignment-score"
        href={`${ASSIGNMENT_API_URL}/score/${assignment.score}`}>
        Update Score
      </a>

      <br />
      <a id="wd-update-assignment-completed"
        href={`${ASSIGNMENT_API_URL}/completed/${assignment.completed}`}>
        Update Completed
      </a>
      <span> </span>
      <input id="wd-assignment-completed" type="checkbox" checked={assignment.completed}
        onChange={(e) => setAssignment({ ...assignment, completed: e.target.checked })}
      />


      <h4>Module (On Your Own)</h4>

      <a id="wd-retrieve-module"
        href={MODULE_API_URL}>
        Get Module
      </a>

      <br />
      <a id="wd-retrieve-module-name"
        href={`${MODULE_API_URL}/name`}>
        Get Module Name
      </a>

      <br />
      <input id="wd-module-name" value={module.name}
        onChange={(e) => setModuleObject({ ...module, name: e.target.value })}
      />
      <span> </span>
      <a id="wd-update-module-name"
        href={`${MODULE_API_URL}/name/${module.name}`}>
        Update Module Name
      </a>

      <br />
      <input id="wd-module-description" value={module.description}
        onChange={(e) => setModuleObject({ ...module, description: e.target.value })}
      />
      <span> </span>
      <a id="wd-update-module-description"
        href={`${MODULE_API_URL}/description/${module.description}`}>
        Update Module Description
      </a>      
    </div>
  );
}