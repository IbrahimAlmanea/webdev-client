"use client";

import { use, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAccountContext } from "../../../../account/AccountContext";
import * as client from "../client";
import QuizDetailsEditor, { Quiz } from "../QuizDetailsEditor";
import { Question } from "../QuizQuestionsEditor";
import Password from "../Password";
import TakeQuiz from "../TakeQuiz";
import LastResults from "../LastResults";

export default function QuizPage({ params }: { params: Promise<{ cid: string; qid: string }> }) {
    const { cid, qid } = use(params);
    const router = useRouter();
    const search = useSearchParams();
    const { currentUser } = useAccountContext();
    const isFaculty = currentUser?.role === "FACULTY";
    const [quiz, setQuiz] = useState<Quiz | null>(null);
    const [error, setError] = useState("");
    const [view, setView] = useState(search.get("edit") === "1" ? "edit" : "details");
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [submitted, setSubmitted] = useState(false);
    const [previewIndex, setPreviewIndex] = useState(0);
    const [previewLocked, setPreviewLocked] = useState<Record<string, boolean>>({});
    const [attempt, setAttempt] = useState<{ attemptNumber: number } | null>(null);
    const [attemptLoaded, setAttemptLoaded] = useState(false);
    const [attemptError, setAttemptError] = useState("");
    const [now, setNow] = useState(() => Date.now());

    const loadQuiz = () => client.findQuizById(qid).then(setQuiz).catch(() => setError("Unable to load quiz."));
    useEffect(() => { client.findQuizById(qid).then(setQuiz).catch(() => setError("Unable to load quiz.")); }, [qid]);
    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
    }, []);
    useEffect(() => {
        if (currentUser?.role !== "STUDENT") return;
        client.findLatestAttempt(qid).then((data) => { setAttempt(data); setAttemptLoaded(true); }).catch(() => { setAttemptError("Unable to load your attempts."); setAttemptLoaded(true); });
    }, [qid, currentUser?.role]);

    if (view === "edit" && isFaculty) return <QuizDetailsEditor quizId={qid} onClose={() => {
        router.replace(`/courses/${cid}/quizzes/${qid}`);
        setView("details");
        loadQuiz();
    }} onPublished={() => router.push(`/courses/${cid}/quizzes`)} />;
    if (error) return <p role="alert">{error}</p>;
    if (!quiz) return <p>Loading quiz...</p>;

    if (currentUser?.role === "STUDENT" && view === "password") return <Password accessCode={quiz.accessCode} onSuccess={() => setView("take")} onCancel={() => setView("details")} />;
    if (currentUser?.role === "STUDENT" && view === "take") return <TakeQuiz quiz={quiz} onCancel={() => setView("details")} onSubmitted={() => {
        setAttemptLoaded(false);
        client.findLatestAttempt(qid).then((data) => { setAttempt(data); setAttemptError(""); setAttemptLoaded(true); }).catch(() => { setAttemptError("Unable to load your attempts."); setAttemptLoaded(true); });
        setView("results");
    }} />;
    if (currentUser?.role === "STUDENT" && view === "results") return <LastResults quiz={quiz} onClose={() => setView("details")} />;

    const questions = quiz.questions || [];
    const points = questions.reduce((sum, question) => sum + (question.points || 0), 0);
    const correct = (question: Question) => {
        const answer = answers[question._id];
        if (question.type === "MULTIPLE_CHOICE") return answer != null && answer === question.correctChoice;
        if (question.type === "TRUE_FALSE") return answer != null && answer === String(question.correctBoolean);
        return answer != null && (question.acceptedAnswers || []).some((value: string) => value.trim().toLowerCase() === answer.trim().toLowerCase());
    };
    const date = (value: string | null) => value ? new Date(value).toLocaleString() : "None";
    const yesNo = (value: boolean) => value ? "Yes" : "No";
    const available = quiz.published && (!quiz.available || now >= new Date(quiz.available).getTime()) && (!quiz.until || now <= new Date(quiz.until).getTime());
    const attemptsLeft = !attempt || attempt.attemptNumber < (quiz.multipleAttempts ? quiz.howManyAttempts : 1);
    const movePreview = (next: number) => {
        const question = questions[previewIndex];
        if (quiz.lockQuestionsAfterAnswering && question && answers[question._id]?.trim()) setPreviewLocked({ ...previewLocked, [question._id]: true });
        setPreviewIndex(next);
    };

    if (view === "preview" && isFaculty) return <div className="rounded border border-gray-300 bg-gray-50 p-4">
        <div className="mb-4 bg-neutral-100 p-3">This is a preview of the quiz. Answers are not saved.</div>
        <h1 className="mb-3 text-2xl font-semibold">{quiz.title} Preview</h1>
        <div dangerouslySetInnerHTML={{ __html: quiz.description || "" }} />
        {submitted && <p className="my-3 font-semibold">Score: {questions.reduce((sum, question) => sum + (correct(question) ? question.points || 0 : 0), 0)} / {points}</p>}
        {questions.map((question, index) => (!quiz.oneQuestionAtATime || submitted || index === previewIndex) && <div key={question._id} className="my-4 border p-4">
            <h2 className="font-semibold">Question {index + 1}: {question.title} ({question.points || 0} pts)</h2>
            <div className="my-2" dangerouslySetInnerHTML={{ __html: question.question || "" }} />
            {question.type === "MULTIPLE_CHOICE" && (question.choices || []).map((choice) => <label key={choice._id} className="block"><input type="radio" name={question._id} disabled={submitted || !!previewLocked[question._id]} checked={answers[question._id] === choice._id} onChange={() => setAnswers({ ...answers, [question._id]: choice._id })} /> {choice.text}</label>)}
            {question.type === "TRUE_FALSE" && ["true", "false"].map((value) => <label key={value} className="block"><input type="radio" name={question._id} disabled={submitted || !!previewLocked[question._id]} checked={answers[question._id] === value} onChange={() => setAnswers({ ...answers, [question._id]: value })} /> {value === "true" ? "True" : "False"}</label>)}
            {question.type === "FILL_BLANK" && <input className="rounded border p-2" disabled={submitted || !!previewLocked[question._id]} value={answers[question._id] || ""} onChange={(e) => setAnswers({ ...answers, [question._id]: e.target.value })} />}
            {submitted && <p className={correct(question) ? "text-green-700" : "text-red-700"}>{correct(question) ? "✓ Correct" : "✗ Incorrect"}</p>}
        </div>)}
        {!submitted && quiz.oneQuestionAtATime && <div className="mb-3 flex gap-2">
            <button className="rounded border px-4 py-2" disabled={previewIndex === 0} onClick={() => movePreview(previewIndex - 1)}>Previous</button>
            <button className="rounded border px-4 py-2" disabled={previewIndex >= questions.length - 1} onClick={() => movePreview(previewIndex + 1)}>Next</button>
        </div>}
        {!submitted && <button className="mr-2 rounded bg-red-600 px-4 py-2 text-white" onClick={() => setSubmitted(true)}>Submit Quiz</button>}
        <button className="rounded border px-4 py-2" onClick={() => { setView("edit"); setAnswers({}); setSubmitted(false); }}>Keep Editing This Quiz</button>
        <button className="ml-2 rounded border px-4 py-2" onClick={() => { setView("details"); setAnswers({}); setSubmitted(false); }}>Back to Details</button>
    </div>;

    return <div className="rounded border border-gray-300 bg-gray-50 p-4">
        {isFaculty && <div className="mb-4 flex justify-end gap-2">
            <button className="rounded border px-4 py-2" onClick={() => { setPreviewIndex(0); setPreviewLocked({}); setView("preview"); }}>Preview</button>
            <button className="rounded border px-4 py-2" onClick={() => setView("edit")}>Edit</button>
        </div>}
        <h1 className="mb-4 text-2xl font-semibold">{quiz.title}</h1>
        <div className="mb-4" dangerouslySetInnerHTML={{ __html: quiz.description || "" }} />
        <dl className="space-y-2 border-y py-4">
            <div><dt className="inline font-semibold">Points: </dt><dd className="inline">{points}</dd></div>
            <div><dt className="inline font-semibold">Questions: </dt><dd className="inline">{questions.length}</dd></div>
            <div><dt className="inline font-semibold">Time Limit: </dt><dd className="inline">{quiz.timeLimit} minutes</dd></div>
            <div><dt className="inline font-semibold">Attempts: </dt><dd className="inline">{quiz.multipleAttempts ? quiz.howManyAttempts : 1}</dd></div>
            {isFaculty && <>
                <div><dt className="inline font-semibold">Quiz Type: </dt><dd className="inline">{quiz.quizType?.replaceAll("_", " ")}</dd></div>
                <div><dt className="inline font-semibold">Assignment Group: </dt><dd className="inline">{quiz.assignmentGroup}</dd></div>
                <div><dt className="inline font-semibold">Shuffle Answers: </dt><dd className="inline">{yesNo(quiz.shuffleAnswers)}</dd></div>
                <div><dt className="inline font-semibold">Multiple Attempts: </dt><dd className="inline">{yesNo(quiz.multipleAttempts)}</dd></div>
                <div><dt className="inline font-semibold">Show Correct Answers: </dt><dd className="inline">{yesNo(quiz.showCorrectAnswers)}{quiz.showCorrectAnswers && quiz.showCorrectAnswersAt ? `, ${date(quiz.showCorrectAnswersAt)}` : ""}</dd></div>
                <div><dt className="inline font-semibold">Access Code: </dt><dd className="inline">{quiz.accessCode || "None"}</dd></div>
                <div><dt className="inline font-semibold">One Question at a Time: </dt><dd className="inline">{yesNo(quiz.oneQuestionAtATime)}</dd></div>
                <div><dt className="inline font-semibold">Webcam Required: </dt><dd className="inline">{yesNo(quiz.webcamRequired)}</dd></div>
                <div><dt className="inline font-semibold">Lock Questions After Answering: </dt><dd className="inline">{yesNo(quiz.lockQuestionsAfterAnswering)}</dd></div>
            </>}
            <div><dt className="inline font-semibold">Due: </dt><dd className="inline">{date(quiz.due)}</dd></div>
            <div><dt className="inline font-semibold">Available: </dt><dd className="inline">{date(quiz.available)}</dd></div>
            <div><dt className="inline font-semibold">Until: </dt><dd className="inline">{date(quiz.until)}</dd></div>
        </dl>
        {currentUser?.role === "STUDENT" && <div className="mt-4 flex gap-2">
            {attempt && <button className="rounded border px-4 py-2" onClick={() => setView("results")}>View Latest Results</button>}
            <button className="rounded bg-red-600 px-4 py-2 text-white disabled:opacity-50" disabled={!attemptLoaded || !!attemptError || !available || !attemptsLeft} onClick={() => setView(quiz.accessCode ? "password" : "take")}>{attempt ? "Retake Quiz" : "Take Quiz"}</button>
        </div>}
        {currentUser?.role === "STUDENT" && attemptError && <p role="alert">{attemptError}</p>}
        {currentUser?.role === "STUDENT" && attemptLoaded && !attemptError && !available && <p>This quiz is not currently available.</p>}
        {currentUser?.role === "STUDENT" && attemptLoaded && !attemptError && !attemptsLeft && <p>No attempts remaining.</p>}
    </div>;
}