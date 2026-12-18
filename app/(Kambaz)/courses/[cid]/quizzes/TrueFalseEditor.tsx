import type { Question } from "./QuizQuestionsEditor";

export default function TrueFalseEditor({ question, onChange }: {
    question: Question;
    onChange: (changes: Partial<Question>) => void
    })
{

    return(
        <fieldset className="rounded border border-gray-300 bg-gray-50 p-3">
            <legend className="font-semibold">Correct answer</legend>
            {[true, false].map((value) =>
                <div className="my-2 flex items-center gap-2" key={String(value)}>
                    <input
                        className="form-check-input"
                        type="radio"
                        name="correct-boolean"
                        id={`answer-${value}`}
                        checked={(question.correctBoolean ?? true) === value}
                        onChange={() => onChange({ correctBoolean: value })}
                    />

                    <label className="form-check-label" htmlFor={`answer-${value}`}>
                        {value ? "True" : "False"}
                    </label>
                </div>
            )}
        </fieldset>
    );
}