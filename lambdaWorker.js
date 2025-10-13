// lambdaWorker/index.js
const AWS = require("aws-sdk");
const S3 = new AWS.S3();
const SNS = new AWS.SNS();
const BUCKET = process.env.BUCKET_NAME;
const TOPIC_ARN = process.env.SNS_ARN;

exports.handler = async (event) => {
  // event.Records é um array de mensagens SQS
  try {
    for (const record of event.Records) {
      const body = JSON.parse(record.body);
      // gerar id caso não exista
      const id = body.id || `${Date.now()}`;
      const key = `purchases/${id}.json`;

      // Salvar em S3
      await S3.putObject({
        Bucket: BUCKET,
        Key: key,
        Body: JSON.stringify(body),
        ContentType: "application/json",
      }).promise();

      // Publicar no SNS (notificação)
      const msg = {
        subject: "Compra processada",
        message: `Compra ${id} processada com ${
          body.produtos ? body.produtos.length : 0
        } produtos.`,
        payload: body,
      };

      await SNS.publish({
        TopicArn: TOPIC_ARN,
        Message: JSON.stringify({ default: msg.message, data: msg.payload }),
        MessageStructure: "json",
      }).promise();

      console.log(`Processado purchase ${id}`);
    }
    return { statusCode: 200 };
  } catch (err) {
    console.error(err);
    throw err;
  }
};
