import type { Question } from "./QuizQuestionsEditor";

export default function MultipleChoiceEditor({ question, onChange }: {
    question: Question;
    onChange: (changes: Partial<Question>) => void
}) {
    return <div className="rounded border border-gray-300 bg-gray-50 p-3">
        <p className="mb-2 font-semibold">Select the correct answer:</p>
        {question.choices.map((choice, index) => <div className="mb-2 flex items-center gap-2" key={choice._id}>
            <input type="radio" name="correct-choice" aria-label={`Correct answer ${index + 1}`} checked={question.correctChoice === choice._id} onChange={() => onChange({ correctChoice: choice._id })} />
            <input className="w-full rounded border bg-white p-2" aria-label={`Answer ${index + 1}`} value={choice.text} onChange={(e) => onChange({ choices: question.choices.map((item) => item._id === choice._id ? { ...item, text: e.target.value } : item) })} />
            <button type="button" className="rounded border border-red-400 px-3 py-2 text-red-700" onClick={() => onChange({ choices: question.choices.filter((item) => item._id !== choice._id), correctChoice: question.correctChoice === choice._id ? "" : question.correctChoice })}>Remove</button>
        </div>)}
        <button type="button" className="rounded border bg-white px-3 py-2" onClick={() => onChange({ choices: [...question.choices, { _id: crypto.randomUUID(), text: "" }] })}>Add Answer</button>
    </div>;
}