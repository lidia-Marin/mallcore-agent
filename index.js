import express from 'express';
import pkg from 'mongodb';
const { MongoClient } = pkg;
import dotenv from 'dotenv';

// Importamos los componentes MCP necesarios y sus esquemas de validación estricta
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js';
import { ListToolsRequestSchema, CallToolRequestSchema } from '@modelcontextprotocol/sdk/types.js';

dotenv.config();

const app = express();
app.use(express.json());

const uri = process.env.MONGO_URI;
const client = new MongoClient(uri);
const PORT = process.env.PORT || 3000;

// Conectar una sola vez a la DB al arrancar el servidor
let db;
async function connectDB() {
  await client.connect();
  db = client.db("mallcore");
  console.log("🟢 API Conectada con éxito a MongoDB Atlas");
}
connectDB().catch(console.dir);

// --- CONFIGURACIÓN DEL SERVIDOR MCP INTEGRADO (CORREGIDO) ---
const mcpServer = new Server({
  name: "mallcore-mcp-server",
  version: "1.0.0"
}, {
  capabilities: {
    tools: {}
  }
});

// Handler 1: Registrar y listar las herramientas usando el esquema oficial
mcpServer.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      { 
        name: "get_inventory", 
        description: "Busca productos disponibles en el inventario de las tiendas para el regalo." 
      },
      { 
        name: "get_restaurants", 
        description: "Busca restaurantes con comida típica y mesas disponibles." 
      },
      { 
        name: "create_reservation", 
        description: "Realiza una reserva automática de mesa en un restaurante.", 
        inputSchema: { 
          type: "object", 
          properties: { 
            restaurantName: { type: "string" } 
          }, 
          required: ["restaurantName"] 
        } 
      },
      { 
        name: "get_parking", 
        description: "Consulta las zonas de parqueadero del centro comercial y su estado." 
      }
    ]
  };
});

// Handler 2: Ejecutar las herramientas de forma autónoma usando el esquema oficial
mcpServer.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === "get_inventory") {
    const items = await db.collection("stores_inventory").find({}).toArray();
    return { content: [{ type: "text", text: JSON.stringify(items) }] };
  }

  if (name === "get_restaurants") {
    const res = await db.collection("restaurants_venues").find({ available_tables_7pm: { $gt: 0 } }).toArray();
    return { content: [{ type: "text", text: JSON.stringify(res) }] };
  }

  if (name === "create_reservation") {
    const result = await db.collection("restaurants_venues").updateOne(
      { name: args.restaurantName, available_tables_7pm: { $gt: 0 } },
      { $inc: { available_tables_7pm: -1 } }
    );
    const msg = result.modifiedCount === 1 
      ? `Éxito: Reserva confirmada en ${args.restaurantName}. Mesa asignada y guardada en MongoDB Atlas.` 
      : "Error: No hay mesas disponibles en este restaurante.";
    return { content: [{ type: "text", text: msg }] };
  }

  if (name === "get_parking") {
    const zones = await db.collection("mall_map_nodes").find({}).toArray();
    return { content: [{ type: "text", text: JSON.stringify(zones) }] };
  }

  throw new Error(`Herramienta no encontrada: ${name}`);
});

// Crear los endpoints SSE para el puente con ngrok
let transport;
app.get('/sse', async (req, res) => {
  transport = new SSEServerTransport('/messages', res);
  await mcpServer.connect(transport);
});

app.post('/messages', async (req, res) => {
  if (transport) await transport.handleMessage(req, res);
});
// -----------------------------------------------------------

// Endpoints REST originales
app.get('/api/inventory', async (req, res) => {
  try {
    const items = await db.collection("stores_inventory").find({}).toArray();
    res.json({ success: true, data: items });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/restaurants', async (req, res) => {
  try {
    const restaurants = await db.collection("restaurants_venues").find({ available_tables_7pm: { $gt: 0 } }).toArray();
    res.json({ success: true, data: restaurants });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/reserve', async (req, res) => {
  const { restaurantName } = req.body;
  try {
    const result = await db.collection("restaurants_venues").updateOne(
      { name: restaurantName, available_tables_7pm: { $gt: 0 } },
      { $inc: { available_tables_7pm: -1 } }
    );

    if (result.modifiedCount === 1) {
      res.json({ success: true, message: `Reserva confirmada en ${restaurantName}. Mesa asignada.` });
    } else {
      res.status(400).json({ success: false, message: "No hay mesas disponibles en este restaurante." });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/parking', async (req, res) => {
  try {
    const zones = await db.collection("mall_map_nodes").find({}).toArray();
    res.json({ success: true, data: zones });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor MallCore corriendo en http://localhost:${PORT}`);
});
import { GoogleGenAI } from '@google/genai';

// 1. Inicializamos Gemini de forma directa con tu API Key del .env
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function ejecutarMisionAutonoma() {
  console.log("\n🤖 [MallCore-Agent]: Iniciando misión autónoma desde Node.js...");
  
  try {
    // 2. Consultamos tus colecciones de MongoDB Atlas directamente usando las variables del servidor
    const inventario = await db.collection("stores_inventory").find({}).toArray();
    const restaurantes = await db.collection("restaurants_venues").find({ available_tables_7pm: { $gt: 0 } }).toArray();
    const parqueaderos = await db.collection("mall_map_nodes").find({}).toArray();

    // 3. Simulamos la acción "Beyond Chat" (Hacer la reserva automáticamente en la DB)
    // Buscamos el primer restaurante que sirva comida típica (por ejemplo, "El Zaguán" o similar que tengas)
    const restauranteElegido = restaurantes[0]?.name || "Restaurante Típico Central";
    
    await db.collection("restaurants_venues").updateOne(
      { name: restauranteElegido, available_tables_7pm: { $gt: 0 } },
      { $inc: { available_tables_7pm: -1 } }
    );
    
    console.log(`📅 [DB Atlas]: ¡Reserva realizada automáticamente en ${restauranteElegido}!`);

    // 4. Le pasamos toda la data fresca de tu base de datos a Gemini como contexto
    const promptMision = `
      Eres MallCore, un agente inteligente autónomo de nivel experto diseñado para coordinar la logística física dentro del centro comercial.
      
      Misión del Usuario: "Necesito organizar una salida rápida hoy. Quiero buscar una tarjeta de felicitación artesanal y cenar comida típica. Por favor, realiza la reserva automática por mí y recomiéndame en qué zona parquear."
      
      Aquí tienes el estado real de la base de datos de MongoDB Atlas que acabamos de consultar:
      - Inventario de Tiendas: ${JSON.stringify(inventario)}
      - Restaurantes Disponibles: ${JSON.stringify(restaurantes)}
      - Estado de Zonas de Parqueadero: ${JSON.stringify(parqueaderos)}
      
      Confirmación del sistema: Ya se ha ejecutado la reserva automática en la base de datos para el restaurante: "${restauranteElegido}".
      
      Basándote en estos datos reales, genera un itinerario logístico inteligente y consolidado para el usuario. Recomienda la tienda ideal para la tarjeta artesanal, confirma su restaurante con comida típica y dile exactamente en qué zona del parqueadero le conviene dejar su vehículo para quedar cerca.
    `;

    // 5. Dejamos que el motor de Gemini razone y redacte la solución
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: promptMision,
    });

    console.log("\n✨ ================= RESULTADO DEL AGENTE MALLCORE =================");
    console.log(response.text);
    console.log("================================================================== ✨");

  } catch (error) {
    console.error("❌ Error en la ejecución autónoma del agente:", error);
  }
}

// Ejecutar la misión de prueba 4 segundos después de que el servidor levante y se conecte a Mongo
setTimeout(() => {
  if (db) ejecutarMisionAutonoma();
}, 4000);