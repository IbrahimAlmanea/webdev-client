"use client";

import { useState } from "react";
import Link from "next/link";
import CourseCard from "./CourseCard";
import {
    emptyCourse,
    type Course,
} from "../store/coursesStore";
import { useAccountContext } from "../account/AccountContext";
import * as client from "../courses/client";
import { useEnrolledCourses } from "../courses/useEnrolledCourses";

export default function Dashboard() {
    const { currentUser } = useAccountContext();
    return <DashboardContent key={currentUser?._id ?? "signed-out"} />;
}

function DashboardContent() {
    const { currentUser } = useAccountContext();
    const { courses, loading, error, refresh: reload } = useEnrolledCourses();
    const [course, setCourse] = useState<Course>(emptyCourse);
    const [actionError, setActionError] = useState(false);

    const onAddCourse = async () => {
        try {
            setActionError(false);
            await client.createCourse(course);
            await reload();
        } catch { setActionError(true); }
    };

    const onUpdateCourse = async () => {
        try {
            setActionError(false);
            await client.updateCourse(course);
            await reload();
        } catch { setActionError(true); }
    };

    const onDeleteCourse = async (courseId: string) => {
        try {
            setActionError(false);
            await client.deleteCourse(courseId);
            await reload();
        } catch { setActionError(true); }
    };

    return (
        <div id="wd-dashboard">
            <h1 id="wd-dashboard-title">Dashboard</h1>
            <Link href="/catalog">Course Catalog</Link>
            <hr />
            {actionError && <p role="alert">Could not update the course. Please try again.</p>}
            {currentUser?.role === "FACULTY" && <>
            <h5 className="flex flex-wrap items-center gap-2">
                New Course
                <button
                    type="button"
                    className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
                    id="wd-add-new-course-click"
                    onClick={onAddCourse}
                >
                    Add
                </button>
                <button
                    type="button"
                    className="rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium"
                    id="wd-update-course-click"
                    onClick={onUpdateCourse}
                >
                    Update
                </button>
            </h5>
            <input
                className="mb-2 mt-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
                value={course.name}
                onChange={(e) => setCourse({ ...course, name: e.target.value })}
                id="wd-course-name"
            />
            <textarea
                className="mb-3 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
                rows={3}
                value={course.description}
                onChange={(e) =>
                    setCourse({ ...course, description: e.target.value })
                }
                id="wd-course-description"
            />
            <hr />
            </>}
            <h2 id="wd-dashboard-published">Published Courses ({courses.length})</h2>
            <hr />
            {!currentUser && <p>Sign in to see your courses.</p>}
            {loading && <p>Loading courses...</p>}
            {error && <p role="alert">Could not load your courses. Please try again.</p>}
            {error && <button type="button" onClick={reload}>Retry</button>}
            {currentUser && !loading && !error && courses.length === 0 && <p>No enrolled courses.</p>}
            <div
                id="wd-dashboard-courses"
                className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
            >
                {courses.map((c) => (
                    <CourseCard
                        key={c._id}
                        course={c}
                        enrolledIds={courses.map((item) => item._id)}
                        onChange={reload}
                        onEdit={() => setCourse(c)}
                        onDelete={() => onDeleteCourse(c._id)}
                    />
                ))}
            </div>
        </div>
    );
}