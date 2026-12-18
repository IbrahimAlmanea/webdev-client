"use client";

import { useEffect, useState } from "react";
import { useAccountContext } from "../account/AccountContext";
import type { Course } from "../store/coursesStore";
import { findMyCourses } from "./client";

type Result = {
  userId: string;
  version: number;
  courses: Course[];
  error: boolean;
};

export function useEnrolledCourses() {
  const { currentUser } = useAccountContext();
  const userId = currentUser?._id;
  const [result, setResult] = useState<Result | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;
    if (!userId) return;

    findMyCourses().then(
      (courses: Course[]) => {
        if (!cancelled) setResult({ userId, version, courses, error: false });
      },
      () => {
        if (!cancelled) setResult({ userId, version, courses: [], error: true });
      },
    );
    return () => { cancelled = true; };
  }, [userId, version]);

  const current = result && result.userId === userId && result.version === version ? result : null;
  return {
    courses: current?.courses ?? [],
    loading: !!userId && !current,
    error: current?.error ?? false,
    refresh: async () => {
      setResult(null);
      setVersion((previous) => previous + 1);
    },
  };
}