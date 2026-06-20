export const filterNumberOnly = (e, callback) => {
  const char = e?.target?.value;
  const numberRegex = /^[0-9]*$/g;

  if (numberRegex.test(char) || char === "") return callback(e);
};
