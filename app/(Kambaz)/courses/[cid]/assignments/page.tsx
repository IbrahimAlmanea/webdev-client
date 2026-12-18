"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FaPlus, FaSearch } from "react-icons/fa";
import AssignmentItem from "./AssignmentItem";
import * as client from "./client";
import { useAccountContext } from "../../../account/AccountContext";

type Assignment = {
  _id: string;
  title: string;
  available?: string;
  due?: string;
  points?: number;
};

export default function Assignments({
  params,
}: {
  params: Promise<{ cid: string }>;
}) {
  const { cid } = use(params);
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const isFaculty = currentUser?.role === "FACULTY";
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    client.findCourseAssignments(cid).then((data) => {
      if (active) {
        setAssignments(data);
        setError("");
      }
    }).catch(() => {
      if (active) setError("Unable to load assignments.");
    });
    return () => { active = false; };
  }, [cid]);
  const addAssignment = async () => {
    if (!isFaculty) return;
    try {
      const assignment = await client.createAssignment(cid, { title: "New Assignment" });
      router.push(`/courses/${cid}/assignments/${assignment._id}`);
    } catch {
      setError("Unable to create assignment.");
    }
  };
  const deleteAssignment = async (aid: string) => {
    if (!isFaculty) return;
    try {
      await client.deleteAssignment(aid);
      setAssignments((current) => current.filter((assignment) => assignment._id !== aid));
      setError("");
    } catch {
      setError("Unable to delete assignment.");
    }
  };
  return (
    <div id="wd-assignments">
      {/* Show API failures so assignment operations do not fail silently. */}
      {error && <p role="alert">{error}</p>}
      {/* The search and assignment button handlers filter results and create an assignment. */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="relative">
          <FaSearch className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-500" />
          <input
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search for Assignments"
            id="wd-search-assignment"
            className="rounded border py-1.5 pr-3 pl-9 text-sm"
          />
        </div>
        {/* Only faculty can create assignments or groups. */}
        {isFaculty && <div className="flex gap-2">
          <button
            id="wd-add-assignment-group"
            type="button"
            className="inline-flex items-center gap-1 rounded border px-3 py-1.5 text-sm"
          >
            <FaPlus /> Group
          </button>
          <button
            id="wd-add-assignment"
            type="button"
            onClick={addAssignment}
            className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            <FaPlus /> Assignment
          </button>
        </div>}
      </div>
      <h3
        id="wd-assignments-title"
        className="mb-3 flex items-center justify-between rounded bg-neutral-200 p-3 text-lg"
      >
        <span>ASSIGNMENTS 40% of Total</span>
        {/* Hide the assignment creation control from non-faculty. */}
        {isFaculty && <button
          type="button"
          className="inline-flex items-center rounded border bg-white px-2 py-0.5 text-sm"
        >
          <FaPlus />
        </button>}
      </h3>
      <ul id="wd-assignment-list" className="m-0 list-none p-0">
        {/* Filter the API results and provide each item with its delete action. */}
        {assignments.filter((assignment) => assignment.title.toLowerCase().includes(search.toLowerCase())).map((assignment) => (
          <AssignmentItem
            key={assignment._id}
            cid={cid}
            aid={assignment._id}
            title={assignment.title}
            details={`Multiple Modules | Not available until ${assignment.available} | Due ${assignment.due} | ${assignment.points} pts`}
            onDelete={isFaculty ? () => deleteAssignment(assignment._id) : undefined}
          />
        ))}
      </ul>
    </div>
  );
}