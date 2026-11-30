// PLACEHOLDER: fictional schools for the demo. A district deployment replaces
// this list with its own schools and departments.
export type SchoolOption = { name: string; level: "elementary" | "middle" | "high" | "district_or_other" };

export const SCHOOLS: SchoolOption[] = [
  { name: "Riverbend Elementary School", level: "elementary" },
  { name: "Oak Hollow Elementary School", level: "elementary" },
  { name: "Mill Creek Elementary School", level: "elementary" },
  { name: "Cedar Park Middle School", level: "middle" },
  { name: "Northgate Middle School", level: "middle" },
  { name: "Riverbend High School", level: "high" },
  { name: "District / Central Office", level: "district_or_other" },
  { name: "Other / Not listed", level: "district_or_other" },
];
