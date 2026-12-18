"use client";

import { useEffect, useRef, useState } from "react";
import MultipleChoiceEditor from "./MultipleChoiceEditor";
import TrueFalseEditor from "./TrueFalseEditor";
import FillBlankEditor from "./FillBlankEditor";

export type Question = {
    _id: string; title: string; question: string; points: number;
    type: "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_BLANK";
    choices: { _id: string; text: string }[]; correctChoice: string;
    correctBoolean: boolean; acceptedAnswers: string[];
};

export function RichTextEditor({ value, onChange, label }: { value: string; onChange: (value: string) => void; label: string }) {
    const editor = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (editor.current && document.activeElement !== editor.current && editor.current.innerHTML !== value) editor.current.innerHTML = value;
    }, [value]);
    return <div>
        <div className="mb-1 flex flex-wrap gap-1" role="toolbar" aria-label={`${label} formatting`}>
            {([ ["bold", "Bold"], ["italic", "Italic"], ["underline", "Underline"], ["insertUnorderedList", "Bullet list"] ] as const).map(([command, text]) => <button key={command} type="button" className="btn btn-sm btn-outline-secondary" onMouseDown={(e) => e.preventDefault()} onClick={() => { editor.current?.focus(); document.execCommand(command); onChange(editor.current?.innerHTML || ""); }}>{text}</button>)}
        </div>
        <div ref={editor} className="rounded border bg-white p-2" style={{ minHeight: "100px" }} contentEditable suppressContentEditableWarning role="textbox" aria-label={label} aria-multiline="true" onInput={(e) => onChange(e.currentTarget.innerHTML)} />
    </div>;
}

export default function QuizQuestionsEditor({ questions, onChange, onEditingChange }: {
    questions: Question[]; onChange: (questions: Question[]) => void; onEditingChange: (editing: boolean) => void;
}) {
    const [draft, setDraft] = useState<Question | null>(null);
    const [index, setIndex] = useState<number | null>(null);
    const [error, setError] = useState("");
    const start = (question: Question, questionIndex: number | null) => {
        setDraft({ ...question, correctBoolean: question.correctBoolean ?? true, choices: (question.choices || []).map((choice) => ({ ...choice })), acceptedAnswers: [...(question.acceptedAnswers || [])] });
        setIndex(questionIndex);
        setError("");
        onEditingChange(true);
    };
    const close = () => { setDraft(null); setIndex(null); setError(""); onEditingChange(false); };
    const save = () => {
        if (!draft) return;
        if (draft.type === "MULTIPLE_CHOICE" && (draft.choices.length < 2 || draft.choices.some((choice) => !choice.text.trim()) || !draft.choices.some((choice) => choice._id === draft.correctChoice))) {
            setError("Add at least two answers and select the correct answer."); return;
        }
        if (draft.type === "FILL_BLANK" && !draft.acceptedAnswers.some((answer) => answer.trim())) {
            setError("Add at least one accepted answer."); return;
        }
        const saved = { ...draft, acceptedAnswers: draft.acceptedAnswers.filter((answer) => answer.trim()) };
        onChange(index === null ? [...questions, saved] : questions.map((question, i) => i === index ? saved : question));
        close();
    };
    const update = (changes: Partial<Question>) => setDraft((current) => current && { ...current, ...changes });
    return <div className="[&_.form-label]:mb-1 [&_.form-label]:block [&_button]:rounded [&_button]:border [&_button]:bg-white [&_button]:px-3 [&_button]:py-2 [&_button:disabled]:opacity-50 [&_input:not([type=radio])]:rounded [&_input:not([type=radio])]:border [&_input:not([type=radio])]:bg-white [&_input:not([type=radio])]:p-2 [&_select]:rounded [&_select]:border [&_select]:bg-white [&_select]:p-2">
        <p className="mb-3 font-semibold">Points: {questions.reduce((total, question) => total + (question.points || 0), 0)}</p>
        {questions.map((question, i) => <div className="mb-2 flex items-center justify-between gap-2 rounded border bg-gray-50 p-3" key={question._id}>
            <div><strong>{question.title || `Question ${i + 1}`}</strong> <span>({question.points || 0} pts)</span></div>
            <div className="d-flex gap-2"><button type="button" className="btn btn-outline-secondary btn-sm" disabled={!!draft} onClick={() => start(question, i)}>Edit</button><button type="button" className="btn btn-outline-danger btn-sm" disabled={!!draft} onClick={() => onChange(questions.filter((_, n) => n !== i))}>Delete</button></div>
        </div>)}
        {!draft && <button type="button" className="btn btn-secondary mt-2" onClick={() => start({ _id: crypto.randomUUID(), title: "New Question", question: "", points: 1, type: "MULTIPLE_CHOICE", choices: [], correctChoice: "", correctBoolean: true, acceptedAnswers: [] }, null)}>New Question</button>}
        {draft && <div className="mt-3 rounded border border-gray-300 bg-gray-50 p-3">
            <div className="row">
                <div className="col-md-5 mb-3"><label className="form-label" htmlFor="question-title">Question Title</label><input id="question-title" className="form-control" value={draft.title || ""} onChange={(e) => update({ title: e.target.value })} /></div>
                <div className="col-md-4 mb-3"><label className="form-label" htmlFor="question-type">Question Type</label><select id="question-type" className="form-select" value={draft.type} onChange={(e) => update({ type: e.target.value as Question["type"] })}><option value="MULTIPLE_CHOICE">Multiple Choice</option><option value="TRUE_FALSE">True/False</option><option value="FILL_BLANK">Fill in the Blank</option></select></div>
                <div className="col-md-3 mb-3"><label className="form-label" htmlFor="question-points">Points</label><input id="question-points" type="number" min="0" className="form-control" value={draft.points ?? 0} onChange={(e) => update({ points: Math.max(0, Number(e.target.value)) })} /></div>
            </div>
            <label className="form-label">Question</label><RichTextEditor value={draft.question || ""} onChange={(question) => update({ question })} label="Question" />
            <div className="mt-3">{draft.type === "MULTIPLE_CHOICE" ? <MultipleChoiceEditor question={draft} onChange={update} /> : draft.type === "TRUE_FALSE" ? <TrueFalseEditor question={draft} onChange={update} /> : <FillBlankEditor question={draft} onChange={update} />}</div>
            {error && <div className="alert alert-danger mt-2" role="alert">{error}</div>}
            <div className="d-flex gap-2 justify-content-end mt-3"><button type="button" className="btn btn-secondary" onClick={close}>Cancel</button><button type="button" className="btn btn-danger" onClick={save}>Save Question</button></div>
        </div>}
    </div>;
}