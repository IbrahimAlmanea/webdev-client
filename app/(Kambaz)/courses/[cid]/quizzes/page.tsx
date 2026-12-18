"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAccountContext } from "../../../account/AccountContext";
import * as client from "./client";
import { Quiz } from "./QuizDetailsEditor";

export default function QuizzesPage({ params }: { params: Promise<{ cid: string }> }) {
    const { cid } = use(params);
    const router = useRouter();
    const { currentUser } = useAccountContext();
    const isFaculty = currentUser?.role === "FACULTY";
    const [quizzes, setQuizzes] = useState<Quiz[]>([]);
    const [scores, setScores] = useState<Record<string, number>>({});
    const [now, setNow] = useState(0);
    const [sort, setSort] = useState("title");
    const [error, setError] = useState("");

    useEffect(() => {
        client.findQuizzesForCourse(cid).then(async (data) => {
            setQuizzes(data);
            setNow(Date.now());
            if (currentUser?.role === "STUDENT") {
                const attempts = await Promise.all((data as Quiz[]).filter((quiz) => quiz.published).map(async (quiz) => {
                    try { return { id: quiz._id, attempt: await client.findLatestAttempt(quiz._id) }; }
                    catch { return { id: quiz._id, attempt: null }; }
                }));
                setScores(Object.fromEntries(attempts.filter(({ attempt }) => attempt).map(({ id, attempt }) => [id, attempt.score])));
            }
        }).catch(() => setError("Unable to load quizzes."));
    }, [cid, currentUser?.role]);

    const addQuiz = async () => {
        try {
            const quiz = await client.createQuiz(cid, {});
            router.push(`/courses/${cid}/quizzes/${quiz._id}?edit=1`);
        } catch { setError("Unable to create quiz."); }
    };
    const deleteQuiz = async (id: string) => {
        try {
            await client.deleteQuiz(id);
            setQuizzes(quizzes.filter((quiz) => quiz._id !== id));
        } catch { setError("Unable to delete quiz."); }
    };
    const togglePublished = async (quiz: Quiz) => {
        try {
            await client.updateQuiz({ published: !quiz.published }, quiz._id);
            setQuizzes(quizzes.map((item) => item._id === quiz._id ? { ...item, published: !item.published } : item));
        } catch { setError("Unable to update quiz."); }
    };
    const availability = (quiz: Quiz) => {
        // The requirements conflict about when a quiz closes; use the Until date as the end of availability.
        if (quiz.available && now < new Date(quiz.available).getTime()) return `Not available until ${new Date(quiz.available).toLocaleString()}`;
        if (quiz.until && now > new Date(quiz.until).getTime()) return "Closed";
        return "Available";
    };
    const visible = quizzes.filter((quiz) => isFaculty || quiz.published)
        .sort((a, b) => String(a[sort as "title" | "due" | "available"] || "").localeCompare(String(b[sort as "title" | "due" | "available"] || "")));

    return <div>
        {error && <p role="alert" className="text-red-600">{error}</p>}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
                <select aria-label="Sort quizzes" className="rounded border p-2" value={sort} onChange={(e) => setSort(e.target.value)}>
                    <option value="title">Sort by name</option><option value="due">Sort by due date</option><option value="available">Sort by available date</option>
                </select>
                {isFaculty && <button className="rounded bg-red-600 px-4 py-2 text-white" onClick={addQuiz}>+ Quiz</button>}
            </div>
        </div>
        <h2 className="bg-neutral-200 p-3 text-lg font-semibold">Quizzes</h2>
        {visible.length === 0 && <p className="p-4">{isFaculty ? "No quizzes yet. Click + Quiz to add one." : "No quizzes found."}</p>}
        <ul className="list-none p-0">
            {visible.map((quiz) => <li key={quiz._id} className="flex items-center justify-between gap-3 border border-l-4 border-l-green-600 p-4">
                <div>
                    <Link className="font-semibold text-red-700" href={`/courses/${cid}/quizzes/${quiz._id}`}>{quiz.title}</Link>
                    <p className="text-sm text-neutral-600">{availability(quiz)} | Due {quiz.due ? new Date(quiz.due).toLocaleString() : "No due date"} | {(quiz.questions || []).reduce((sum, question) => sum + (question.points || 0), 0)} pts | {(quiz.questions || []).length} Questions{currentUser?.role === "STUDENT" && scores[quiz._id] != null ? ` | Score: ${scores[quiz._id]}` : ""}</p>
                </div>
                {isFaculty && <div className="flex items-center gap-3">
                    <button aria-label={quiz.published ? "Unpublish quiz" : "Publish quiz"} onClick={() => togglePublished(quiz)}>{quiz.published ? "✅" : "🚫"}</button>
                    <details className="relative"><summary className="cursor-pointer" aria-label="Quiz options">⋮</summary><div className="absolute right-0 z-10 flex min-w-32 flex-col border bg-white p-2 shadow">
                        <Link href={`/courses/${cid}/quizzes/${quiz._id}?edit=1`}>Edit</Link>
                        <button className="text-left" onClick={() => deleteQuiz(quiz._id)}>Delete</button>
                        <button className="text-left" onClick={() => togglePublished(quiz)}>{quiz.published ? "Unpublish" : "Publish"}</button>
                    </div></details>
                </div>}
            </li>)}
        </ul>
    </div>;
}