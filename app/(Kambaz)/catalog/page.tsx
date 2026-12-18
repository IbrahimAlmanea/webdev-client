"use client";

import { useEffect, useState } from "react";
import { useAccountContext } from "../account/AccountContext";
import { fetchAllCourses } from "../courses/client";
import { useEnrolledCourses } from "../courses/useEnrolledCourses";
import CourseCard from "../dashboard/CourseCard";
import type { Course } from "../store/coursesStore";

export default function Catalog() {
  const { currentUser } = useAccountContext();
  return <CatalogContent key={currentUser?._id ?? "signed-out"} />;
}

function CatalogContent() {
  const { currentUser } = useAccountContext();
  const { courses: enrolledCourses, loading: enrollmentsLoading, error: enrollmentsError, refresh } = useEnrolledCourses();
  const [result, setResult] = useState<{ courses: Course[]; error: boolean } | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchAllCourses().then(
      (courses: Course[]) => { if (!cancelled) setResult({ courses, error: false }); },
      () => { if (!cancelled) setResult({ courses: [], error: true }); },
    );
    return () => { cancelled = true; };
  }, [version]);

  return (
    <div id="wd-catalog">
      <h1>Course Catalog</h1>
      {!currentUser && <p>Sign in to enroll in courses.</p>}
      {!result && <p>Loading catalog...</p>}
      {result?.error && <><p role="alert">Could not load the catalog. Please try again.</p><button type="button" onClick={() => { setResult(null); setVersion((previous) => previous + 1); }}>Retry</button></>}
      {enrollmentsLoading && <p>Loading your enrollments...</p>}
      {enrollmentsError && <><p role="alert">Could not load your enrollments. Please try again.</p><button type="button" onClick={refresh}>Retry</button></>}
      {result && !result.error && !enrollmentsLoading && !enrollmentsError && (
        <>
          {result.courses.length === 0 && <p>No courses available.</p>}
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {result.courses.map((course) => (
              <CourseCard key={course._id} course={course} mode="catalog" enrolledIds={enrolledCourses.map((item) => item._id)} onChange={refresh} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}