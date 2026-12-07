import axios from "axios";
import type { CourseModule } from "../../../store/modulesStore";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;


export const findModulesForCourse = async (courseId: string) => {
  const { data } = await axios.get(`${COURSES_API}/${courseId}/modules`);
  return data;
};

export const createModule = async (
  courseId: string,
  module: Partial<CourseModule>,
) => {
  const { data } = await axios.post(`${COURSES_API}/${courseId}/modules`, module);
  return data;
};

export const updateModule = async (module: CourseModule) => {
  const { data } = await axios.put(`${COURSES_API}/${module.course}/modules/${module._id}`, module);
  return data;
};

export const deleteModule = async (module: CourseModule) => {
  const { data } = await axios.delete(`${COURSES_API}/${module.course}/modules/${module._id}`);
  return data;
};
