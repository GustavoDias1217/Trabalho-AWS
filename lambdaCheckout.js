// lambdaCheckout/index.js
const AWS = require("aws-sdk");
const ddb = new AWS.DynamoDB.DocumentClient();
const SNS = new AWS.SNS();
const TABLE_NAME = process.env.TABLE_NAME || "compras-serverless-dev-compras";
const TOPIC_ARN = process.env.SNS_ARN;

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
    const body = event.body ? JSON.parse(event.body) : null;
    if (!body || !body.produtos || !Array.isArray(body.produtos)) {
      return response(400, { error: "Campos obrigatórios: produtos (array)" });
    }

    const compra = {
      id: body.id ? String(body.id) : String(Date.now()),
      date: body.date || new Date().toISOString(),
      produtos: body.produtos,
      status: "processada"
    };

    // Salvar no DynamoDB
    await ddb.put({ TableName: TABLE_NAME, Item: compra }).promise();
    console.log('Compra salva no DynamoDB:', compra.id);

    // Enviar notificação SNS
    let snsResult = null;
    if (TOPIC_ARN) {
      try {
        const message = {
          subject: "Compra processada",
          message: `Compra ${compra.id} processada com ${compra.produtos.length} produtos.`,
          compraId: compra.id,
          timestamp: compra.date
        };

        snsResult = await SNS.publish({
          TopicArn: TOPIC_ARN,
          Message: JSON.stringify(message),
          Subject: "Nova Compra Processada"
        }).promise();
        
        console.log('Notificação SNS enviada:', snsResult.MessageId);
      } catch (snsError) {
        console.error('Erro ao enviar SNS (mas compra foi salva):', snsError);
        // Não falha a operação por causa do SNS
      }
    } else {
      console.warn('SNS_ARN não configurado, notificação não enviada');
    }

    return response(201, { 
      message: "Compra processada com sucesso!", 
      compra,
      snsEnviado: !!snsResult,
      snsMessageId: snsResult?.MessageId || null
    });
  } catch (err) {
    console.error(err);
    return response(500, { error: "Erro ao processar compra" });
  }
};
