import type { Course, Lesson, Module, User } from "@/lib/types";

export function isCourseVisible(course: Course) {
  return course.status === "published";
}

export function getTeacherById(users: User[], id: string) {
  return users.find((user) => user.id === id);
}

export function getModulesByCourse(modules: Module[], courseId: string) {
  return modules
    .filter((module) => module.courseId === courseId)
    .sort((a, b) => a.order - b.order);
}

export function getLessonsByCourse(lessons: Lesson[], courseId: string) {
  return lessons
    .filter((lesson) => lesson.courseId === courseId)
    .sort((a, b) => a.order - b.order);
}

export function getLessonsByModule(lessons: Lesson[], moduleId: string) {
  return lessons
    .filter((lesson) => lesson.moduleId === moduleId)
    .sort((a, b) => a.order - b.order);
}


