/** Short form for an in-depth lesson. sections: [title, ...points]; table: [caption, head, ...rows];
 * example: [problem, steps, answer]. Same shape as the entries of grade10DeepLessons.js. */
export const deep = (sections, [caption, head, ...rows], [problem, steps, answer], mistakes) => ({
  sections: sections.map(([title, ...points]) => ({ title, points })),
  table: { caption, head, rows },
  example: { problem, steps, answer },
  mistakes,
})
