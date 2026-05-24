require("dotenv").config();

const FormData = require("form-data");

const groq = require("./groq");

const s3 = require("./s3");

const { getMeetingId } = require("./utils");

const { GetObjectCommand, PutObjectCommand } = require("@aws-sdk/client-s3");

exports.handler = async (event) => {
  try {
    const record = event.Records[0];

    const bucketName = record.s3.bucket.name;

    const objectKey = decodeURIComponent(
      record.s3.object.key.replace(/\+/g, " "),
    );

    const meetingId = getMeetingId(objectKey);

    // Download audio from S3

    const audioObject = await s3.send(
      new GetObjectCommand({
        Bucket: bucketName,
        Key: objectKey,
      }),
    );

    const audioBuffer = Buffer.from(
      await audioObject.Body.transformToByteArray(),
    );

    // Prepare form data

    const formData = new FormData();

    formData.append("file", audioBuffer, {
      filename: "meeting.mp3",
    });

    formData.append("model", "whisper-large-v3");

    // Send to Groq

    const response = await groq.post("/audio/transcriptions", formData, {
      headers: formData.getHeaders(),
    });

    const transcript = response.data.text;

    // Save transcript to S3

    const transcriptJson = {
      meetingId,
      transcript,
      createdAt: new Date().toISOString(),
    };

    await s3.send(
      new PutObjectCommand({
        Bucket: process.env.TRANSCRIPT_BUCKET,

        Key: `${meetingId}/transcript.json`,

        Body: JSON.stringify(transcriptJson, null, 2),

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
