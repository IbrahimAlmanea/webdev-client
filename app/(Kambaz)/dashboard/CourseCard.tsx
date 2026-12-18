import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import * as coursesClient from "../courses/client";
import { useAccountContext } from "../account/AccountContext";
import type { Course } from "../store/coursesStore";

export default function CourseCard({
                                     course,
                                     enrolledIds,
                                     onChange,
                                     onEdit,
                                     onDelete,
                                     mode = "dashboard",
                                   }: {
  course: Course;
  enrolledIds: string[];
  onChange: () => Promise<void>;
  onEdit?: () => void;
  onDelete?: () => void;
  mode?: "dashboard" | "catalog";
}) {
  const { currentUser } = useAccountContext();
  const [error, setError] = useState(false);
  const [pending, setPending] = useState(false);
  const enrolled = currentUser
      ? enrolledIds.includes(course._id)
      : null;

  const onEnroll = async () => {
    if (!currentUser || enrolled || pending) return;
    try {
      setPending(true);
      setError(false);
      await coursesClient.enrollIntoCourse(currentUser._id, course._id);
      await onChange();
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  };

  const onUnenroll = async () => {
    if (!currentUser || !enrolled || pending) return;
    try {
      setPending(true);
      setError(false);
      await coursesClient.unenrollFromCourse(currentUser._id, course._id);
      await onChange();
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  };

  return (
      <div className="wd-dashboard-course w-[300px] max-w-full overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm">
        <div className="text-neutral-900">
          <Image
              src={course.image}
              width={300}
              height={160}
              alt={course.name}
              className="h-40 w-full object-cover"
          />
          <div className="p-4">
            {error && <p role="alert">Could not update enrollment. Please try again.</p>}
            <h5 className="wd-dashboard-course-title m-0 mb-2 truncate text-lg font-semibold whitespace-nowrap">
              {enrolled ? <Link href={`/courses/${course._id}/home`}>{course.name}</Link> : course.name}
            </h5>
            <p className="wd-dashboard-course-description m-0 mb-3 h-[100px] overflow-hidden text-sm text-neutral-600">
              {course.description}
            </p>
            {enrolled && <Link href={`/courses/${course._id}/home`} className="wd-dashboard-course-link inline-flex items-center justify-center rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white no-underline">Go</Link>}
            {mode === "dashboard" && currentUser?.role === "FACULTY" && <button
                type="button"
                id="wd-edit-course-click"
                className="ms-2 inline-flex items-center justify-center rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium"
                onClick={onEdit}
            >
              Edit
            </button>}
            {mode === "dashboard" && currentUser?.role === "FACULTY" && <button
                type="button"
                id="wd-delete-course-click"
                className="ms-2 inline-flex items-center justify-center rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
                onClick={onDelete}
            >
              Delete
            </button>}
            {enrolled !== null && (mode === "dashboard" || currentUser?.role === "STUDENT") && (
                <button
                    type="button"
                    id="wd-enrollment-click"
                    className={"ms-2 inline-flex items-center justify-center rounded px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50 " + (enrolled ? "bg-red-600" : "bg-green-600")}
                    disabled={pending || (mode === "catalog" && !!enrolled)}
                    onClick={() => {
                      if (enrolled) {
                        onUnenroll();
                      } else {
                        onEnroll();
                      }
                    }}
                >
                  {enrolled ? (mode === "catalog" ? "Enrolled" : "Unenroll") : "Enroll"}
                </button>
            )}
          </div>
        </div>
      </div>
  );
}