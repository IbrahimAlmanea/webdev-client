import axios from "axios";

const axiosWithCredentials = axios.create({ withCredentials: true });
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const QUIZZES_API = `${HTTP_SERVER}/api/quizzes`;
const COURSES_API = `${HTTP_SERVER}/api/courses`;

export const findQuizzesForCourse = async (courseId: string) => {
    const { data } = await axios.get(`${COURSES_API}/${courseId}/quizzes`);
    return data;
};

export const findQuizById = async (quizId: string) => {
    const { data } = await axios.get(`${QUIZZES_API}/${quizId}`);
    return data;
};

export const createQuiz = async (courseId: string, quiz: unknown) => {
    const { data } = await axios.post(`${COURSES_API}/${courseId}/quizzes`, quiz);
    return data;
};

export const updateQuiz = async (quiz: unknown, quizId: string) => {
    const { data } = await axios.put(`${QUIZZES_API}/${quizId}`, quiz);
    return data;
};

export const deleteQuiz = async (quizId: string) => {
    const { data } = await axios.delete(`${QUIZZES_API}/${quizId}`);
    return data;
};

export const findLatestAttempt = async (quizId: string) => {
    const { data } = await axiosWithCredentials.get(`${QUIZZES_API}/${quizId}/attempts/latest`);
    return data;
};

export const createAttempt = async (quizId: string, answers: unknown) => {
    const { data } = await axiosWithCredentials.post(`${QUIZZES_API}/${quizId}/attempts`, { answers });
    return data;
};