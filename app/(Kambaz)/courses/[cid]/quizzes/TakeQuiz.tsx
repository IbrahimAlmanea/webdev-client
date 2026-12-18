"use client";

import { useEffect, useRef, useState } from "react";
import axios from "axios";
import type { Quiz } from "./QuizDetailsEditor";
import * as client from "./client";

export default function TakeQuiz({ quiz, onSubmitted, onCancel }: {
    quiz: Quiz; onSubmitted: () => void; onCancel: () => void;
}) {
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const answersRef = useRef(answers);
    const submitting = useRef(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [index, setIndex] = useState(0);
    const [locked, setLocked] = useState<Record<string, boolean>>({});
    const [choices] = useState(() => Object.fromEntries((quiz.questions || []).map((question) => {
        const items = [...(question.choices || [])];
        if (quiz.shuffleAnswers) for (let i = items.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [items[i], items[j]] = [items[j], items[i]];
        }
        return [question._id, items];
    })));
    const [deadline] = useState(() => quiz.timeLimit > 0 ? Date.now() + quiz.timeLimit * 60000 : 0);
    const [remaining, setRemaining] = useState(() => quiz.timeLimit > 0 ? Math.ceil(quiz.timeLimit * 60) : 0);
    const submitRef = useRef<() => void>(() => {});
    useEffect(() => { answersRef.current = answers; }, [answers]);

    const submit = async () => {
        if (submitting.current) return;
        submitting.current = true;
        setSaving(true);
        setError("");
        const payload = (quiz.questions || []).map((question) => {
            const value = answersRef.current[question._id];
            if (value === undefined || (question.type === "FILL_BLANK" && !value.trim())) return { questionId: question._id };
            if (question.type === "MULTIPLE_CHOICE") return { questionId: question._id, selectedChoice: value };
            if (question.type === "TRUE_FALSE") return { questionId: question._id, booleanAnswer: value === "true" };
            return { questionId: question._id, textAnswer: value };
        });
        try {
            await client.createAttempt(quiz._id, payload);
            onSubmitted();
        } catch (err) {
            setError(axios.isAxiosError(err) && err.response?.status === 403 ? "No attempts remaining." : "Could not submit quiz. Please try again.");
        } finally {
            submitting.current = false;
            setSaving(false);
        }
    };
    useEffect(() => { submitRef.current = submit; });
    useEffect(() => {
        if (!deadline) return;
        const tick = () => {
            const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
            setRemaining(seconds);
            if (!seconds) { clearInterval(timer); submitRef.current(); }
        };
        const timer = setInterval(tick, 1000);
        return () => clearInterval(timer);
    }, [deadline]);

    const update = (id: string, value: string) => {
        if (saving || (deadline > 0 && remaining === 0) || locked[id]) return;
        setAnswers((current) => ({ ...current, [id]: value }));
    };
    const questions = quiz.questions || [];
    const move = (next: number) => {
        const question = questions[index];
        if (quiz.lockQuestionsAfterAnswering && question && answers[question._id]?.trim()) setLocked((current) => ({ ...current, [question._id]: true }));
        setIndex(next);
    };
    return <div className="rounded border border-gray-300 bg-gray-50 p-4 [&_.d-block]:my-1 [&_.d-block]:block [&_.d-flex]:flex [&_button]:rounded [&_button]:border [&_button]:bg-white [&_button]:px-3 [&_button]:py-2 [&_button:disabled]:opacity-50">
        <h1 className="mb-3 text-2xl font-semibold">{quiz.title}</h1>
        {deadline > 0 && <p className="mb-3 font-semibold text-red-700" role="timer">Time remaining: {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")}</p>}
        <div dangerouslySetInnerHTML={{ __html: quiz.description || "" }} />
        {questions.length === 0 && <p>This quiz has no questions.</p>}
        {questions.map((question, i) => (!quiz.oneQuestionAtATime || i === index) && <div key={question._id} className="my-3 rounded border bg-white p-3">
            <h2 className="mb-2 text-lg font-semibold">Question {i + 1}: {question.title} ({question.points || 0} pts)</h2>
            <div className="mb-2" dangerouslySetInnerHTML={{ __html: question.question || "" }} />
            {question.type === "MULTIPLE_CHOICE" && choices[question._id]?.map((choice) => <label className="d-block" key={choice._id}><input type="radio" name={question._id} disabled={saving || !!locked[question._id] || (deadline > 0 && remaining === 0)} checked={answers[question._id] === choice._id} onChange={() => update(question._id, choice._id)} /> {choice.text}</label>)}
            {question.type === "TRUE_FALSE" && ["true", "false"].map((value) => <label className="d-block" key={value}><input type="radio" name={question._id} disabled={saving || !!locked[question._id] || (deadline > 0 && remaining === 0)} checked={answers[question._id] === value} onChange={() => update(question._id, value)} /> {value === "true" ? "True" : "False"}</label>)}
            {question.type === "FILL_BLANK" && <input className="w-full rounded border p-2" aria-label={`Answer to question ${i + 1}`} disabled={saving || !!locked[question._id] || (deadline > 0 && remaining === 0)} value={answers[question._id] || ""} onChange={(e) => update(question._id, e.target.value)} />}
            {quiz.lockQuestionsAfterAnswering && !quiz.oneQuestionAtATime && !locked[question._id] && <button type="button" className="btn btn-outline-secondary mt-2" disabled={saving || !answers[question._id]?.trim()} onClick={() => setLocked((current) => ({ ...current, [question._id]: true }))}>Lock answer</button>}
            {locked[question._id] && <p className="mt-2 mb-0">Answer locked.</p>}
        </div>)}
        {quiz.oneQuestionAtATime && questions.length > 0 && <div className="d-flex gap-2 mb-3"><button type="button" className="btn btn-secondary" disabled={saving || index === 0} onClick={() => move(index - 1)}>Previous</button><button type="button" className="btn btn-secondary" disabled={saving || index === questions.length - 1} onClick={() => move(index + 1)}>Next</button></div>}
        {error && <p role="alert" className="text-red-700">{error}</p>}
        <div className="d-flex gap-2"><button type="button" className="btn btn-danger" disabled={saving} onClick={submit}>{saving ? "Submitting..." : "Submit Quiz"}</button><button type="button" className="btn btn-secondary" disabled={saving} onClick={onCancel}>Cancel</button></div>
    </div>;
}