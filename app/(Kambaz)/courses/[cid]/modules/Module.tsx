"use client";

import type { ReactNode } from "react";
import GreenCheckmark from "./GreenCheckmark";
import ModuleControlButtons from "./ModuleControlButtons";
import { useModulesStore, type CourseModule } from "../../../store/modulesStore";
import * as client from "./client";
import { useAccountContext } from "../../../account/AccountContext";

export default function Module({
  module,
  children,
}: {
  module: CourseModule;
  children?: ReactNode;
}) {
  const { currentUser } = useAccountContext();
  const updateModule = useModulesStore((state) => state.updateModule);
  const editModule = useModulesStore((state) => state.editModule);

  const onUpdateModule = async (module: CourseModule, newName: string) => {
    const moduleWithNewName = {...module, name: newName,};
    const saved = await client.updateModule(moduleWithNewName);
    updateModule(saved);
  };

  return (
    <li className="wd-module mb-5 overflow-hidden border border-neutral-400 p-0 text-xl">
      <div className="wd-title flex items-center justify-between bg-neutral-200 p-3 ps-2">
        {currentUser?.role === "FACULTY" && module.editing ? (
          <form
            onSubmit={async (event) => {
              event.preventDefault();
              const formData = new FormData(event.currentTarget);
              const savedModule = await onUpdateModule(
                  module, String(formData.get("name") ?? ""));
            }}
            className="flex flex-1 items-center gap-2"
          >
            <input
              className="min-w-0 flex-1 rounded border border-neutral-300 bg-white px-2 py-1"
              name="name"
              defaultValue={module.name}
              aria-label="Module name"
              required
            />
            <button
              type="submit"
              className="rounded bg-blue-600 px-3 py-1 text-sm font-medium text-white"
            >
              Save
            </button>
            <button
              type="button"
              className="rounded border border-neutral-300 bg-white px-3 py-1 text-sm"
              onClick={() => editModule(module._id)}
            >
              Cancel
            </button>
          </form>
        ) : (
          <span>{module.name}</span>
        )}
        <div className="flex items-center gap-3">
          <GreenCheckmark />
          {currentUser?.role === "FACULTY" && <ModuleControlButtons module={module} />}
        </div>
      </div>
      <ul className="wd-lessons m-0 list-none p-0">{children}</ul>
    </li>
  );
}