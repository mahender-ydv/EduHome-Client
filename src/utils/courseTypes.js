// Keep these values in sync with the `courseType` enum in
// server/models/ClassModel.js. Centralized here so every page that shows or
// selects a course type (admin form, homepage filters, course cards) uses the
// exact same labels.
export const COURSE_TYPES = [
  { value: "academic_class", label: "School Class", example: "e.g. Class 10, Class 12" },
  { value: "exam_prep", label: "Exam Prep / Competitive", example: "e.g. SSC, UPSC, Bank PO, NEET" },
  { value: "certification", label: "Certification Course", example: "e.g. Data Analytics Certificate" },
  { value: "skill_course", label: "Skill / Hobby Course", example: "e.g. Spoken English, Coding" },
  { value: "other", label: "Other", example: "" },
];

export const courseTypeLabel = (value) =>
  COURSE_TYPES.find((t) => t.value === value)?.label || "Course";
