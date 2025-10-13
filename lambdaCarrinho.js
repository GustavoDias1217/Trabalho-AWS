// lambdaCarrinho/index.js — DynamoDB DocumentClient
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
    const method = event.httpMethod;
    const body = event.body ? JSON.parse(event.body) : null;

    if (method === "GET") {
      const scan = await ddb.scan({ TableName: TABLE_NAME }).promise();
      const items = scan.Items || [];
      return response(200, items);
    }

    if (method === "POST") {
      if (!body || !body.nome || !body.unidade || body.quantidade === undefined) {
        return response(400, { error: "Campos obrigatórios: nome, unidade, quantidade" });
      }
      
      const produto = {
        codigo: body.codigo ? Number(body.codigo) : Date.now(),
        nome: String(body.nome),
        unidade: String(body.unidade),
        quantidade: Number(body.quantidade),
        codBarra: body.codBarra ? String(body.codBarra) : ""
      };

      await ddb.put({ TableName: TABLE_NAME, Item: produto }).promise();
      return response(201, { message: "Produto salvo com sucesso!", produto });
    }

    if (method === "PUT") {
      if (!body || body.codigo === undefined) {
        return response(400, { error: "Informe codigo para atualizar" });
      }
      const produto = { ...body, codigo: Number(body.codigo) };
      if (produto.quantidade !== undefined) produto.quantidade = Number(produto.quantidade);
      await ddb.put({ TableName: TABLE_NAME, Item: produto }).promise();
      return response(200, produto);
    }

    if (method === "DELETE") {
      let codigo = null;
      if (body && body.codigo !== undefined) codigo = Number(body.codigo);
      else if (event.queryStringParameters && event.queryStringParameters.codigo)
        codigo = Number(event.queryStringParameters.codigo);
      if (!codigo) return response(400, { error: "Informe codigo" });
      await ddb.delete({ TableName: TABLE_NAME, Key: { codigo } }).promise();
      return response(200, { message: "Excluído" });
    }

    return response(400, { error: "Método não suportado" });
  } catch (err) {
    console.error(err);
    return response(500, { error: "Erro" });
  }
};
