const { randomUUID } = require("crypto");

function generateMeetingId() {
  return randomUUID();
}

module.exports = {
  generateMeetingId,
};
