function getMeetingId(key) {
  return key.split("/")[0];
}

module.exports = {
  getMeetingId,
};
