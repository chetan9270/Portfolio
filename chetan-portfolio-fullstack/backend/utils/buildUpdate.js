// Turns a validated PUT body into MongoDB update operators.
//   { title: "New", githubUrl: null }  ->  { $set: { title: "New" }, $unset: { githubUrl: "" } }
// `null` means "clear this field". Empty operators are omitted (MongoDB rejects an empty $set).
const buildUpdate = (body) => {
  const set = {};
  const unset = {};
  for (const [key, value] of Object.entries(body)) {
    if (value === null) unset[key] = "";
    else set[key] = value;
  }
  const update = {};
  if (Object.keys(set).length > 0) update.$set = set;
  if (Object.keys(unset).length > 0) update.$unset = unset;
  return update;
};

module.exports = buildUpdate;
