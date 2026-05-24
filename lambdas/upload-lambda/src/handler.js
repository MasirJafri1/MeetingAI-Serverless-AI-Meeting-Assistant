require("dotenv").config();

const s3 = require("./s3");

const { PutObjectCommand } = require("@aws-sdk/client-s3");

const { generateMeetingId } = require("./utils");

exports.handler = async (event) => {
  try {
    const body = JSON.parse(event.body);

    const base64File = body.file;

    const fileName = body.fileName;

    const buffer = Buffer.from(base64File, "base64");

    const meetingId = generateMeetingId();

    const key = `${meetingId}/${fileName}`;

    await s3.send(
      new PutObjectCommand({
        Bucket: process.env.UPLOAD_BUCKET,

        Key: key,

        Body: buffer,
      }),
    );

    return {
      statusCode: 200,

      headers: {
        "Access-Control-Allow-Origin": "*",
      },

      body: JSON.stringify({
        success: true,
        meetingId,
      }),
    };
  } catch (error) {
    console.error(error);

    return {
      statusCode: 500,

      headers: {
        "Access-Control-Allow-Origin": "*",
      },

      body: JSON.stringify({
        success: false,
        message: error.message,
      }),
    };
  }
};
