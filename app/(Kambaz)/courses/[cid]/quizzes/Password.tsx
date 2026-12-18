"use client";

import { useState } from "react";

export default function Password({ accessCode, onSuccess, onCancel }: {
    accessCode: string; onSuccess: () => void; onCancel: () => void;
}) {
    const [code, setCode] = useState("");
    const [error, setError] = useState("");

    return <form className="max-w-md rounded border bg-gray-50 p-4" onSubmit={(e) => {
        e.preventDefault();
        if (code === accessCode) onSuccess();
        else setError("Incorrect access code. Please try again.");
    }}>
        <label className="mb-2 block font-semibold" htmlFor="quiz-access-code">Access Code</label>
        <input id="quiz-access-code" type="password" className="mb-2 w-full rounded border bg-white p-2" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" />
        {error && <p className="mb-2 text-red-700" role="alert">{error}</p>}
        <div className="flex gap-2"><button className="rounded bg-red-700 px-4 py-2 text-white" type="submit">Start Quiz</button><button className="rounded border bg-white px-4 py-2" type="button" onClick={onCancel}>Cancel</button></div>
    </form>;
}