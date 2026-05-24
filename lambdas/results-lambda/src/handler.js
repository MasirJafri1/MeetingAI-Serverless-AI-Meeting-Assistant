require("dotenv").config();

const s3 = require("./s3");

const { GetObjectCommand } = require("@aws-sdk/client-s3");

exports.handler = async (event) => {
  try {
    const meetingId = event.pathParameters.id;

    // Fetch transcript

    const transcriptObject = await s3.send(
      new GetObjectCommand({
        Bucket: process.env.TRANSCRIPT_BUCKET,

        Key: `${meetingId}/transcript.json`,
      }),
    );

    const transcriptBuffer = Buffer.from(
      await transcriptObject.Body.transformToByteArray(),
    );

    const transcriptJson = JSON.parse(transcriptBuffer.toString());

    // Fetch summary

    const summaryObject = await s3.send(
      new GetObjectCommand({
        Bucket: process.env.SUMMARY_BUCKET,

        Key: `${meetingId}/summary.json`,
      }),
    );

    const summaryBuffer = Buffer.from(
      await summaryObject.Body.transformToByteArray(),
    );

    const summaryJson = JSON.parse(summaryBuffer.toString());

    return {
      statusCode: 200,

      headers: {
        "Access-Control-Allow-Origin": "*",
      },

      body: JSON.stringify({
        success: true,

        transcript: transcriptJson.transcript,

        summary: summaryJson.summary,
      }),
    };
  } catch (error) {
    console.error(error);

    return {
      statusCode: 404,

      headers: {
        "Access-Control-Allow-Origin": "*",
      },

      body: JSON.stringify({
        success: false,
        processing: true,
      }),
    };
  }
};
