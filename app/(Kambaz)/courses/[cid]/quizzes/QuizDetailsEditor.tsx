"use client";

import { useEffect, useState } from "react";
import * as client from "./client";
import QuizQuestionsEditor, { Question, RichTextEditor } from "./QuizQuestionsEditor";

export type Quiz = {
    _id: string; title: string; description: string; published: boolean; quizType: string; assignmentGroup: string;
    shuffleAnswers: boolean; timeLimit: number; multipleAttempts: boolean; howManyAttempts: number;
    showCorrectAnswers: boolean; showCorrectAnswersAt: string | null; accessCode: string;
    oneQuestionAtATime: boolean; webcamRequired: boolean; lockQuestionsAfterAnswering: boolean;
    due: string | null; available: string | null; until: string | null; questions: Question[];
};

const dateValue = (value: string | null) => {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

export default function QuizDetailsEditor({ quizId, onClose, onPublished }: {
    quizId: string; onClose: () => void; onPublished: () => void;
}) {
    const [quiz, setQuiz] = useState<Quiz | null>(null);
    const [loadedId, setLoadedId] = useState("");
    const [tab, setTab] = useState("details");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const [editingQuestion, setEditingQuestion] = useState(false);

    useEffect(() => {
        let active = true;
        client.findQuizById(quizId).then((data) => {
            if (active) {
                if (data) setQuiz({ ...data, questions: data.questions || [] });
                else setQuiz(null);
                setError(data ? "" : "Quiz not found.");
                setLoadedId(quizId);
            }
        }).catch(() => { if (active) { setQuiz(null); setError("Could not load quiz."); setLoadedId(quizId); } });
        return () => { active = false; };
    }, [quizId]);

    const save = async (publish: boolean) => {
        if (!quiz || saving) return;
        setSaving(true);
        setError("");
        try {
            await client.updateQuiz({ ...quiz, published: publish || quiz.published }, quizId);
            if (publish) onPublished();
            else onClose();
        } catch {
            setError("Could not save quiz. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    if (loadedId !== quizId || !quiz) return <div>{loadedId === quizId ? error : "Loading quiz..."} <button type="button" onClick={onPublished}>Cancel</button></div>;
    const update = (field: string, value: unknown) => setQuiz({ ...quiz, [field]: value });
    return (
        <div className="rounded border border-gray-300 bg-gray-50 p-4 [&_.form-label]:mb-1 [&_.form-label]:block [&_.form-check]:mb-2 [&_.row]:gap-3 [&_button]:rounded [&_button]:border [&_button]:bg-white [&_button]:px-3 [&_button]:py-2 [&_button:disabled]:opacity-50 [&_input:not([type=checkbox])]:rounded [&_input:not([type=checkbox])]:border [&_input:not([type=checkbox])]:bg-white [&_input:not([type=checkbox])]:p-2 [&_input[type=checkbox]]:mr-2 [&_select]:rounded [&_select]:border [&_select]:bg-white [&_select]:p-2">
            <div className="mb-3 flex gap-2 border-b pb-2">
                <button type="button" className={tab === "details" ? "font-bold text-red-700" : ""} onClick={() => setTab("details")}>Details</button>
                <button type="button" className={tab === "questions" ? "font-bold text-red-700" : ""} onClick={() => setTab("questions")}>Questions</button>
            </div>
            <div hidden={tab !== "details"}>
                <label className="form-label" htmlFor="quiz-title">Quiz Title</label>
                <input id="quiz-title" className="form-control mb-3" value={quiz.title || ""} onChange={(e) => update("title", e.target.value)} />
                <label className="form-label">Description</label>
                <RichTextEditor value={quiz.description || ""} onChange={(value) => update("description", value)} label="Description" />
                <p className="mt-3">Points: {quiz.questions.reduce((total, question) => total + (question.points || 0), 0)}</p>
                <div className="row mt-3">
                    <div className="col-md-6 mb-3"><label className="form-label" htmlFor="quiz-type">Quiz Type</label><select id="quiz-type" className="form-select" value={quiz.quizType || "GRADED_QUIZ"} onChange={(e) => update("quizType", e.target.value)}><option value="GRADED_QUIZ">Graded Quiz</option><option value="PRACTICE_QUIZ">Practice Quiz</option><option value="GRADED_SURVEY">Graded Survey</option><option value="UNGRADED_SURVEY">Ungraded Survey</option></select></div>
                    <div className="col-md-6 mb-3"><label className="form-label" htmlFor="assignment-group">Assignment Group</label><select id="assignment-group" className="form-select" value={quiz.assignmentGroup || "QUIZZES"} onChange={(e) => update("assignmentGroup", e.target.value)}><option value="QUIZZES">Quizzes</option><option value="EXAMS">Exams</option><option value="ASSIGNMENTS">Assignments</option><option value="PROJECT">Project</option></select></div>
                </div>
                {([
                    ["shuffleAnswers", "Shuffle Answers"], ["multipleAttempts", "Allow Multiple Attempts"],
                    ["showCorrectAnswers", "Show Correct Answers"], ["oneQuestionAtATime", "One Question at a Time"],
                    ["webcamRequired", "Webcam Required"], ["lockQuestionsAfterAnswering", "Lock Questions After Answering"],
                ] as const).map(([field, label]) => <div className="form-check mb-2" key={field}><input id={field} type="checkbox" className="form-check-input" checked={!!quiz[field]} onChange={(e) => update(field, e.target.checked)} /><label className="form-check-label" htmlFor={field}>{label}</label></div>)}
                <div className="row mt-2">
                    <div className="col-md-4 mb-3"><label className="form-label" htmlFor="timeLimit">Time Limit (minutes)</label><input id="timeLimit" type="number" min="0" className="form-control" value={quiz.timeLimit ?? 0} onChange={(e) => update("timeLimit", Math.max(0, Number(e.target.value)))} /></div>
                    {quiz.multipleAttempts && <div className="col-md-4 mb-3"><label className="form-label" htmlFor="howManyAttempts">Allowed Attempts</label><input id="howManyAttempts" type="number" min="1" className="form-control" value={quiz.howManyAttempts ?? 1} onChange={(e) => update("howManyAttempts", Math.max(1, Number(e.target.value)))} /></div>}
                    <div className="col-md-4 mb-3"><label className="form-label" htmlFor="accessCode">Access Code</label><input id="accessCode" className="form-control" value={quiz.accessCode || ""} onChange={(e) => update("accessCode", e.target.value)} /></div>
                </div>
                <div className="row">{([ ["due", "Due"], ["available", "Available From"], ["until", "Until"], ["showCorrectAnswersAt", "Show Correct Answers At"] ] as const).map(([field, label]) => <div className="col-md-3 mb-3" key={field}><label className="form-label" htmlFor={field}>{label}</label><input id={field} type="datetime-local" className="form-control" value={dateValue(quiz[field])} onChange={(e) => update(field, e.target.value ? new Date(e.target.value).toISOString() : null)} /></div>)}</div>
            </div>
            <div hidden={tab !== "questions"}><QuizQuestionsEditor questions={quiz.questions} onChange={(questions) => update("questions", questions)} onEditingChange={setEditingQuestion} /></div>
            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            {editingQuestion && <p>Save or cancel the question edit before saving the quiz.</p>}
            <div className="d-flex gap-2 justify-content-end mt-3">
                <button type="button" className="btn btn-secondary" onClick={onPublished} disabled={saving}>Cancel</button>
                <button type="button" className="btn btn-secondary" onClick={() => save(false)} disabled={saving || editingQuestion}>Save</button>
                <button type="button" className="btn btn-danger" onClick={() => save(true)} disabled={saving || editingQuestion}>Save &amp; Publish</button>
            </div>
        </div>
    );
}