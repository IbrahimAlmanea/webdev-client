"use client";

import { useEffect, useState } from "react";
import type { Quiz } from "./QuizDetailsEditor";
import * as client from "./client";

type Attempt = {
    attemptNumber: number; submittedAt: string; score: number; totalPoints: number;
    answers: { questionId: string; questionTitle: string; questionText: string; questionPoints: number; selectedChoice?: string; booleanAnswer?: boolean; textAnswer?: string; correctAnswers: string[]; isCorrect: boolean; pointsEarned: number }[];
};

export default function LastResults({ quiz, onClose }: { quiz: Quiz; onClose: () => void }) {
    const [attempt, setAttempt] = useState<Attempt | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
        let active = true;
        client.findLatestAttempt(quiz._id).then((data) => { if (active) { setAttempt(data); setError(""); setLoading(false); } }).catch(() => { if (active) { setError("Could not load results."); setLoading(false); } });
        return () => { active = false; };
    }, [quiz._id]);
    useEffect(() => {
        if (!quiz.showCorrectAnswers || !quiz.showCorrectAnswersAt) return;
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
    }, [quiz.showCorrectAnswers, quiz.showCorrectAnswersAt]);
    const showCorrect = quiz.showCorrectAnswers && (!quiz.showCorrectAnswersAt || now >= new Date(quiz.showCorrectAnswersAt).getTime());
    return <div className="rounded border border-gray-300 bg-gray-50 p-4">
        <h1 className="mb-3 text-2xl font-semibold">Latest Results: {quiz.title}</h1>
        {loading ? <p>Loading results...</p> : error ? <p role="alert" className="text-red-700">{error}</p> : !attempt ? <p>No attempts yet.</p> : <>
            <p>Attempt {attempt.attemptNumber} · Submitted {new Date(attempt.submittedAt).toLocaleString()}</p>
            <p className="mb-3 font-semibold">Score: {attempt.score} / {attempt.totalPoints}</p>
            {attempt.answers.map((answer, index) => {
                const question = (quiz.questions || []).find((item) => item._id === answer.questionId);
                const choiceText = (id: string) => question?.choices?.find((choice) => choice._id === id)?.text || id;
                const value = answer.selectedChoice != null ? choiceText(answer.selectedChoice) : answer.booleanAnswer != null ? (answer.booleanAnswer ? "True" : "False") : answer.textAnswer || "No answer";
                return <div key={answer.questionId} className="mb-3 rounded border bg-white p-3">
                    <h2 className="mb-2 text-lg font-semibold">Question {index + 1}: {answer.questionTitle}</h2>
                    <div dangerouslySetInnerHTML={{ __html: answer.questionText || "" }} />
                    <p className="mb-1">Your answer: {value}</p>
                    <p className={answer.isCorrect ? "text-green-700" : "text-red-700"}>{answer.isCorrect ? "✓ Correct" : "✗ Incorrect"} ({answer.pointsEarned} / {answer.questionPoints} pts)</p>
                    {showCorrect && <p>Correct answer: {(answer.correctAnswers || []).map((item) => answer.selectedChoice != null || question?.type === "MULTIPLE_CHOICE" ? choiceText(item) : item).join(", ") || "Not available"}</p>}
                </div>;
            })}
        </>}
        <button type="button" className="rounded border bg-white px-4 py-2" onClick={onClose}>Back</button>
    </div>;
}