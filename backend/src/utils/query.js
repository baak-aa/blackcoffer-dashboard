export const parseCSV = (value) => {
  if (!value || typeof value !== "string") return [];
  return value
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
};

export const nonEmpty = (v) => v !== null && v !== undefined && !(typeof v === "string" && v.trim() === "");
