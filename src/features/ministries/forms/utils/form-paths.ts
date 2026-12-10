/** Routes of the forms pages, and the way back to a ministry's Forms tab. */
export const formPaths = {
  list: (ministryId: string) =>
    `/ministries?ministryId=${ministryId}&tab=forms`,
  create: (ministryId: string) => `/ministries/${ministryId}/forms/new`,
  edit: (ministryId: string, formId: string) =>
    `/ministries/${ministryId}/forms/${formId}/edit`,
  answer: (ministryId: string, formId: string) =>
    `/ministries/${ministryId}/forms/${formId}`,
  responses: (ministryId: string, formId: string) =>
    `/ministries/${ministryId}/forms/${formId}/responses`,
}
