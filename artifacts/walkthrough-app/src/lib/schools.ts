// Fictional schools for the demo district, Dogwood County Schools (named for
// North Carolina's state flower). A district deployment replaces this list
// with its own schools and departments.
export type SchoolOption = { name: string; level: "elementary" | "middle" | "high" | "district_or_other" };

export const SCHOOLS: SchoolOption[] = [
  { name: "Dogwood Hollow Elementary School", level: "elementary" },
  { name: "Cardinal Creek Elementary School", level: "elementary" },
  { name: "Honeybee Hill Elementary School", level: "elementary" },
  { name: "Longleaf Crossing Middle School", level: "middle" },
  { name: "Emerald Branch Middle School", level: "middle" },
  { name: "Dogwood County High School", level: "high" },
  { name: "District / Central Office", level: "district_or_other" },
  { name: "Other / Not listed", level: "district_or_other" },
];
