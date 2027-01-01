// Slides, PDF files and shared class materials are hidden from every account.
// Nothing is deleted: set this to true to show the library, the lesson files and the upload forms again.
export const SHOW_MATERIALS = false

// "Một ngày làm nghề" is hidden from every account; results already saved are kept. Set to true to show it again.
export const SHOW_CAREERS = false

// The mechanical workshop page is hidden the same way.
export const SHOW_WORKSHOP = false

// Grades 6 to 9 (THCS) are hidden the same way: their lessons, labs, tests and results are kept. Build with
// VITE_SHOW_THCS=true to show them again; the unit tests always run with them, so that they stay in working order.
export const SHOW_THCS = import.meta.env?.VITE_SHOW_THCS === 'true'
