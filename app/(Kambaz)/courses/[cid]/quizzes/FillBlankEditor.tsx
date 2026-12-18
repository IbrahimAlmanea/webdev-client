import type { Question } from "./QuizQuestionsEditor";

export default function FillBlankEditor({ question, onChange }: {
        question: Question; onChange:
            (changes: Partial<Question>) => void
        })
{

    return (
    <div className="rounded border border-gray-300 bg-gray-50 p-3">
        <p className="mb-2 font-semibold">Accepted answers:</p>
        {question.acceptedAnswers.map((answer, index) =>
            <div className="mb-2 flex gap-2" key={index}>
                <input
                    className="w-full rounded border bg-white p-2"
                    aria-label={`Accepted answer ${index + 1}`}
                    value={answer}
                    onChange={(e) =>
                        onChange({
                            acceptedAnswers:
                                question.acceptedAnswers.map(
                                    (item, i) =>
                                        i === index ? e.target.value : item
                                )
                        })}
                />

                <button
                    type="button"
                    className="rounded border border-red-400 px-3 py-2 text-red-700"
                    onClick={() =>
                        onChange({
                            acceptedAnswers: question.acceptedAnswers.filter(
                                (_, i) => i !== index
                            )
                        })}
                >
                    Remove
                </button>

            </div>
        )}

        <button
            type="button"
            className="rounded border bg-white px-3 py-2"
            onClick={() =>
                onChange(
                    { acceptedAnswers: [...question.acceptedAnswers, ""] }
                )
            }
        >
            Add Answer
        </button>

    </div>
    );
}