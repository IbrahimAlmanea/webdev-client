"use client";

import { ReactNode, useState } from "react";
import { useParams } from "next/navigation";
import { FaAlignJustify } from "react-icons/fa6";
import CourseNavigation from "./Navigation";
import Breadcrumb from "./Breadcrumb";
import { useAccountContext } from "../../account/AccountContext";
import { useEnrolledCourses } from "../useEnrolledCourses";

export default function CoursesLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const { currentUser } = useAccountContext();
  if (!currentUser) return <p>Sign in to view this course.</p>;
  return <EnrolledCourseLayout key={currentUser._id}>{children}</EnrolledCourseLayout>;
}

function EnrolledCourseLayout({ children }: { children: ReactNode }) {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const { courses, loading, error, refresh } = useEnrolledCourses();
  const course = courses.find((c) => c._id === courseId);
  const [showCourseNav, setShowCourseNav] = useState(true);

  if (loading) return <p>Loading course...</p>;
  if (error) return <div><p role="alert">Could not load your courses.</p><button type="button" onClick={refresh}>Retry</button></div>;
  if (!course) return <p>This course is unavailable.</p>;

  return (
    <div id="wd-courses">
      <h2 className="text-2xl font-semibold text-red-600">
        <FaAlignJustify
          className="me-4 mb-1 inline cursor-pointer text-xl"
          onClick={() => setShowCourseNav(!showCourseNav)}
          title="Toggle course navigation"
        />
        <Breadcrumb course={course} />
      </h2>
      <hr className="my-3" />
      <div className="flex gap-4">
        {showCourseNav ? (
          <div className="hidden w-[140px] shrink-0 md:block">
            <CourseNavigation cid={courseId} />
          </div>
        ) : null}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}