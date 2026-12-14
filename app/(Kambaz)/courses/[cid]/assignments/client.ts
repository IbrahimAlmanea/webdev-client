import axios from "axios";


const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const ASSIGNMENTS_API = `${HTTP_SERVER}/api/assignments`;
const COURSES_API = `${HTTP_SERVER}/api/courses`;


export const findCourseAssignments = async (courseId: string) => {
    const { data } = await axios.get(`${COURSES_API}/${courseId}/assignments`);
    return data;
};

export const findAssignmentById = async (assignmentId: string) => {
    const { data } = await axios.get(`${ASSIGNMENTS_API}/${assignmentId}`);
    return data;
};

export const createAssignment = async (courseId: string, assignment: unknown) => {
    const { data } = await axios.post(`${COURSES_API}/${courseId}/assignments`, assignment);
    return data;
};

export const deleteAssignment = async (assignmentId: string) => {
    const { data } = await axios.delete(`${ASSIGNMENTS_API}/${assignmentId}`);
    return data;
};

export const updateAssignment = async (assignment: unknown, assignmentId: string) => {
    const { data } = await axios.put(
        `${ASSIGNMENTS_API}/${assignmentId}`,
        assignment,
    );
    return data;
};