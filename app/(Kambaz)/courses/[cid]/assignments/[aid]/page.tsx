"use client";

import Link from "next/link";
import { use, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import * as client from "../client";
import { useAccountContext } from "../../../../account/AccountContext";

type Assignment = {
  _id: string;
  title?: string;
  description?: string;
  points?: number;
  due?: string;
  available?: string;
  [key: string]: unknown;
};

export default function AssignmentEditor({
  params,
}: {
  params: Promise<{ cid: string; aid: string }>;
}) {
  const { cid, aid } = use(params);
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const isFaculty = currentUser?.role === "FACULTY";
  const editor = useRef<HTMLDivElement>(null);
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    client.findAssignmentById(aid).then((data) => {
      if (active) {
        setAssignment(data);
        setError(data ? "" : "Assignment not found.");
      }
    }).catch(() => {
      if (active) setError("Unable to load assignment.");
    });
    return () => { active = false; };
  }, [aid]);
  const saveAssignment = async (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    if (!isFaculty || !assignment || !editor.current) return;
    const value = (id: string) => editor.current?.querySelector<HTMLInputElement | HTMLTextAreaElement>(`#${id}`)?.value ?? "";
    try {
      await client.updateAssignment({
        ...assignment,
        title: value("wd-name"),
        description: value("wd-description"),
        points: Number(value("wd-points")),
        due: value("wd-due-date"),
        available: value("wd-available-from"),
      }, aid);
      router.push(`/courses/${cid}/assignments`);
    } catch {
      setError("Unable to save assignment.");
    }
  };
  // Non-faculty see assignment content without any editable fields or save controls.
  if (!isFaculty) return (
    <div id="wd-assignments-editor">
      {/* Keep loading and error feedback visible in the read-only view. */}
      {error ? <p role="alert">{error}</p> : !assignment ? <p>Loading assignment...</p> : (
        <>
          <h2 className="mb-4">{assignment.title}</h2>
          <p className="mb-4 whitespace-pre-wrap">{assignment.description}</p>
          <p>Points: {assignment.points ?? 100}</p>
          <p>Due: {assignment.due?.slice(0, 10) || "Not specified"}</p>
          <p>Available from: {assignment.available?.slice(0, 10) || "Not specified"}</p>
        </>
      )}
    </div>
  );
  return (
    // The ref reads the existing fields on save; the key initializes them after the API response.
    <div id="wd-assignments-editor" ref={editor} key={assignment?._id ?? "loading"}>
      {/* Report loading and save failures without discarding the editor. */}
      {error && <p role="alert">{error}</p>}
      <div className="grid grid-cols-1">
        <label htmlFor="wd-name" className="mb-4">Assignment Name</label>
        <input 
          id="wd-name" 
          defaultValue={assignment?.title ?? ""} 
          className="assignment-editor-inputs mb-4" 
        />
        <p className="mb-4 text-red-500">Assignment id: {aid}</p>
        <textarea 
          id="wd-description" 
          className=" border border-gray-300 rounded-md h-30 mb-4 w-full"
          defaultValue={assignment?.description ?? ""}
          rows={8}
        >
        </textarea>
      </div>

      {/* Date defaults are normalized for date inputs when the API returns timestamps. */}
      <div className="grid grid-cols-3 gap-4">
        <label 
          htmlFor="wd-points" 
          className="text-right"
        >
          Points
        </label>

        <input 
          id="wd-points" 
          defaultValue={assignment?.points ?? 100} 
          className="assignment-editor-inputs col-span-2"
        />

        <label 
          htmlFor="wd-group" 
          className="text-right"
        >
          Assignment Group
        </label>

        <select 
          id="wd-group" 
          className="assignment-editor-inputs  col-span-2"
        >
          <option>ASSIGNMENTS</option>
          <option>QUIZZES</option>
          <option>EXAMS</option>
          <option>PROJECT</option>
        </select>

        <label 
          htmlFor="wd-display-grade-as" 
          className="text-right"
        >
          Display Grade as
        </label>

        <select 
          id="Display Grade as" 
          className="assignment-editor-inputs col-span-2" 
        >
          <option>Percentage</option>
          <option>Points</option>
        </select>

        <label 
          htmlFor="wd-submission-type" 
          className="text-right "
        >
          Submission Type
        </label>

        <div className="flex flex-col p-4 border border-gray-300 rounded-lg col-span-2">
          <select id="wd-submission-type" className="assignment-editor-inputs">
              <option>Online</option>
              <option>Offline</option>
          </select>

          <div>
            <div  className="text-xl font-bold my-4"><label htmlFor="wd-online-entry-options">Online Entry Options</label></div>
            <div className="text-xl">
              <div>
                <input type="checkbox" name="online-entry-options" id="wd-text-entry" className="assignment-editor-checkboxes" />
                <label htmlFor="wd-text-entry">Text Entry</label>
              </div>
              <div>
                <input type="checkbox" name="online-entry-options" id="wd-website-url" className="assignment-editor-checkboxes"/>
                <label htmlFor="wd-website-url">Website URL</label>
              </div>
              <div>
                <input type="checkbox" name="online-entry-options" id="wd-media-recordings" className="assignment-editor-checkboxes"/>
                <label htmlFor="wd-media-recordings">Media Recordings</label>
              </div>
              <div>
                <input type="checkbox" name="online-entry-options" id="wd-student-annotation" className="assignment-editor-checkboxes"/>
                <label htmlFor="wd-student-annotation">Student Annotation</label>
              </div>
              <div>
                <input type="checkbox" name="online-entry-options" id="wd-file-upload" className="assignment-editor-checkboxes"/>
                <label htmlFor="wd-file-upload">File Upload</label>
              </div>
            </div>
          </div>
        </div>

        <label className="text-right">Assign</label>
        
        <div className="flex flex-col text-xl font-bold border border-gray-300 rounded-lg p-4 col-span-2">
          <label htmlFor="wd-assign-to">Assign to</label>
          <input id="wd-assign-to" type="text" className="assignment-editor-inputs mb-4"/>
          
          <label 
            htmlFor="wd-due-date"
          >
            Due
          </label>

          <input 
            id="wd-due-date" 
            type="date" 
            className="assignment-editor-inputs mb-4"
            defaultValue={assignment?.due?.slice(0, 10)}
          />

          <div className="grid grid-cols-2 gap-2">
            <label htmlFor="wd-available-from">Available from</label>
            <label htmlFor="wd-available-until">Until</label>

            <input 
              id="wd-available-from" 
              type="date" 
              className="assignment-editor-inputs" 
              defaultValue={assignment?.available?.slice(0, 10)}
            />

            <input 
              id="wd-available-until" 
              type="date" 
              className="assignment-editor-inputs"
              defaultValue={assignment?.due?.slice(0, 10) ?? undefined}

            />  
          </div>              
        </div>
      </div>
      <div className="mt-4 grid grid-cols-1">
        <label htmlFor="wd-ai-editor-notes" className="mb-4">
          Sample notes
        </label>
        <textarea
          id="wd-ai-editor-notes"
          className="w-full border border-gray-300 rounded-md h-30 mb-4"
        />
      </div>
      <div className="border-t border-gray-300 text-right h-15 py-6 px-4 mt-10">
        <Link 
          href={`/courses/${cid}/assignments`}
          id="wd-cancel" 
          className="border border-gray-300 bg-gray-100 text-black rounded-lg no-underline px-6 py-3 m-2"
        >
          Cancel
        </Link>
        
        {" "}
        
        {/* The save handler persists the existing editable fields through the API. */}
        <Link 
          href={`/courses/${cid}/assignments`}
          id="wd-save" 
          onClick={saveAssignment}
          className="bg-red-700 text-white rounded-lg no-underline px-6 py-3"
        >
          Save
        </Link>

      </div>
    </div>
  );
}