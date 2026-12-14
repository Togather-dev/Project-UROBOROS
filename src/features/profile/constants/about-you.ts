export type EthnicityGroup = {
  title?: string
  options: { label: string; value: string }[]
}

/**
 * 2021 Census / NHS expanded ethnic categories, as in v2. `value` is stored in
 * `profiles.ethnicity` and shown as-is, so it stays self-describing. "Not
 * known" (99) is left out: it means "never asked", which a self-selected
 * answer can't be.
 */
export const ETHNICITY_GROUPS: EthnicityGroup[] = [
  {
    title: "White",
    options: [
      { label: "British", value: "White - British" },
      { label: "Irish", value: "White - Irish" },
      {
        label: "Any other White background",
        value: "White - Any other White background",
      },
    ],
  },
  {
    title: "Mixed",
    options: [
      {
        label: "White and Black Caribbean",
        value: "Mixed - White and Black Caribbean",
      },
      {
        label: "White and Black African",
        value: "Mixed - White and Black African",
      },
      { label: "White and Asian", value: "Mixed - White and Asian" },
      {
        label: "Any other mixed background",
        value: "Mixed - Any other mixed background",
      },
    ],
  },
  {
    title: "Asian or Asian British",
    options: [
      { label: "Indian", value: "Asian or Asian British - Indian" },
      { label: "Pakistani", value: "Asian or Asian British - Pakistani" },
      { label: "Bangladeshi", value: "Asian or Asian British - Bangladeshi" },
      {
        label: "Any other Asian background",
        value: "Asian or Asian British - Any other Asian background",
      },
    ],
  },
  {
    title: "Black or Black British",
    options: [
      { label: "Caribbean", value: "Black or Black British - Caribbean" },
      { label: "African", value: "Black or Black British - African" },
      {
        label: "Any other Black background",
        value: "Black or Black British - Any other Black background",
      },
    ],
  },
  {
    title: "Other Ethnic Groups",
    options: [
      { label: "Chinese", value: "Other Ethnic Groups - Chinese" },
      {
        label: "Any other ethnic group",
        value: "Other Ethnic Groups - Any other ethnic group",
      },
    ],
  },
  { options: [{ label: "Not stated", value: "Not stated" }] },
]

export const GENDER_OPTIONS = ["Male", "Female", "Other", "Prefer not to say"]

/** Shown for an About You field the user hasn't answered. */
export const NOT_DISCLOSED = "Not Disclosed"
