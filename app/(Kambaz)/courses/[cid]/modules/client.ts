import axios from "axios";
import type { CourseModule } from "../../../store/modulesStore";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const MODULES_API = `${HTTP_SERVER}/api/modules`;


export const findModulesForCourse = async (courseId: string) => {
  const { data } = await axios.get(`${COURSES_API}/${courseId}/modules`);
  return data;
};

export const createModuleForCourse = async (
    courseId: string,
    module: unknown,
) => {
  const response = await axios.post(
      `${COURSES_API}/${courseId}/modules`,
      module,
  );
  return response.data;
};

export const updateModule = async (
    module: { _id: string },
) => {
  const { data } = await axios.put(
      `${MODULES_API}/${module._id}`,
      module,
  );
  return data;
};

export const deleteModule = async (moduleId: string) => {
  const response = await axios.delete(`${MODULES_API}/${moduleId}`);
  return response.data;
};

