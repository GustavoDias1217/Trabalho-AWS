// lambdaListar/index.js — DynamoDB DocumentClient
const AWS = require("aws-sdk");
const ddb = new AWS.DynamoDB.DocumentClient();
const TABLE_NAME = process.env.TABLE_NAME;

function response(statusCode, body) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
    body: JSON.stringify(body),
  };
}

exports.handler = async (event) => {
  try {
    console.log('GET /produtos chamado - TABLE_NAME:', TABLE_NAME);
    const scan = await ddb.scan({ TableName: TABLE_NAME }).promise();
    const items = scan.Items || [];
    console.log('Produtos encontrados:', items.length);
    return response(200, items);
  } catch (err) {
    console.error('Erro no GET /produtos:', err);
    return response(500, { error: "Erro ao ler produtos" });
  }
};
