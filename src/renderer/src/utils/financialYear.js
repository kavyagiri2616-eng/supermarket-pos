export const getCurrentFinancialYear = (date = new Date()) => {
  const currentYear = date.getFullYear();
  const currentMonth = date.getMonth(); // 0-indexed, so 3 is April
  
  if (currentMonth >= 3) {
    // April to December
    return `${currentYear}-${(currentYear + 1).toString().slice(2)}`;
  } else {
    // January to March
    return `${currentYear - 1}-${currentYear.toString().slice(2)}`;
  }
};

export const formatFinancialYear = (fyString) => {
  if (!fyString) return '';
  return `FY ${fyString}`;
};
