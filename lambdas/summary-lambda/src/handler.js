require("dotenv").config();

const groq = require("./groq");

const s3 = require("./s3");

const { buildPrompt } = require("./prompt");

const { GetObjectCommand, PutObjectCommand } = require("@aws-sdk/client-s3");

exports.handler = async (event) => {
  try {
    console.log(JSON.stringify(event, null, 2));

    const record = event.Records[0];

    const bucketName = record.s3.bucket.name;

    const objectKey = decodeURIComponent(
      record.s3.object.key.replace(/\+/g, " "),
    );

    const meetingId = objectKey.split("/")[0];

    // Get transcript file

    const transcriptObject = await s3.send(
      new GetObjectCommand({
        Bucket: bucketName,
        Key: objectKey,
      }),
    );

    const transcriptBuffer = Buffer.from(
      await transcriptObject.Body.transformToByteArray(),
    );

    const transcriptJson = JSON.parse(transcriptBuffer.toString());

    const transcript = transcriptJson.transcript;

    // Build prompt

    const prompt = buildPrompt(transcript);

    // Call Groq Llama

    const response = await groq.post("/chat/completions", {
      model: "llama-3.3-70b-versatile",

      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],

      temperature: 0.3,
    });

    const summaryText = response.data.choices[0].message.content;

    // Save summary

    const summaryJson = {
      meetingId,
      summary: summaryText,
      createdAt: new Date().toISOString(),
    };

    await s3.send(
      new PutObjectCommand({
        Bucket: process.env.SUMMARY_BUCKET,

        Key: `${meetingId}/summary.json`,

        Body: JSON.stringify(summaryJson, null, 2),

        ContentType: "application/json",
      }),
    );

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
      }),
    };
  } catch (error) {
    console.error(error);

    return {
      statusCode: 500,
      body: JSON.stringify({
        success: false,
        message: error.message,
      }),
    };
  }
};
