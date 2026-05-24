const axios = require("axios");

module.exports = axios.create({
  baseURL: "https://api.groq.com/openai/v1",

  headers: {
    Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
  },
});
