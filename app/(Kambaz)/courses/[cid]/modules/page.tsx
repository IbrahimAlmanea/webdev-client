"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { useModulesStore } from "../../../store/modulesStore";
import * as client from "./client";
import Lesson from "./Lesson";
import Module from "./Module";
import ModulesControls from "./ModulesControls";

export default function Modules() {

  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const allModules = useModulesStore((state) => state.modules);
  const setModules = useModulesStore((state) => state.setModules);
  const modules = allModules.filter((module) => module.course === courseId);
  const addModule = useModulesStore((state) => state.addModule);


  // useEffect(() => {
  //   if (!courseId) {
  //     return;
  //   }
  //   let cancelled = false;
  //   void client.findModulesForCourse(courseId).then((loadedModules) => {
  //     if (!cancelled) {
  //       setModules(loadedModules);
  //     }
  //   });
  //   return () => {
  //     cancelled = true;
  //   };
  // }, [courseId, setModules]);

  const load = async () => {
    setModules(await client.findModulesForCourse(courseId));
  };
  useEffect(() => {
    load();
  }, [courseId]);

  return (
    <div>
      <ModulesControls />
      <ul id="wd-modules" className="m-0 list-none p-0">
        {modules.map((module) => (
          <Module key={module._id} module={module}>
            {module.lessons?.map((lesson) => (
              <Lesson key={lesson._id} title={lesson.name} />
            ))}
          </Module>
        ))}
      </ul>
    </div>
  );
}