"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAccountContext } from "../AccountContext";
import * as client from "../client";

export default function Signup() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"STUDENT" | "FACULTY">("STUDENT");
  const { setCurrentUser } = useAccountContext();
  const router = useRouter();

  const signup = async () => {
    let user = {username, password, role}
    const current = await client.signup(user);
    setCurrentUser(current);
    router.push("/account/profile");
  };

  return (
    <div id="wd-signup-screen">
      <h3 className="mb-3 text-2xl font-semibold">Sign up</h3>
      <input
        id="wd-username"
        placeholder="username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        className="mb-2 w-full rounded border border-neutral-300 px-3 py-2"
      />
      <input
        id="wd-password"
        placeholder="password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="mb-2 w-full rounded border border-neutral-300 px-3 py-2"
      />
      <label htmlFor="wd-role">Role</label>
      <select
        id="wd-role"
        value={role}
        onChange={(e) => setRole(e.target.value as "STUDENT" | "FACULTY")}
        className="mb-2 w-full rounded border border-neutral-300 px-3 py-2"
      >
        <option value="STUDENT">Student</option>
        <option value="FACULTY">Faculty</option>
      </select>
      <button 
        type="button" 
        onClick={signup} 
        id="wd-signup-btn"
        className="mb-2 block w-full rounded-md bg-blue-700 px-3 py-2 text-center text-white no-underline"
      >
        Sign up
      </button>
      <Link 
        href="/account/signin" 
        id="wd-signin-link"
        className="mb-2 block w-full rounded-md bg-blue-700 px-3 py-2 text-center text-white no-underline"
      >
        Sign in
      </Link>
    </div>
  );
}