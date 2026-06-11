# MallCore-Agent 🛒🤖
Built for the **Google Cloud Rapid Agent Hackathon** (Retail Track - MongoDB Partner Bucket).

MallCore is an autonomous AI Agent powered by Gemini that orchestrates brick-and-mortar mall logistics. It moves **Beyond Chat** by connecting directly to a MongoDB Atlas cluster via the Model Context Protocol (MCP) to execute multi-step physical world missions based on user intent.

### 🌟 Key Features
- **Multi-Step Reasoning:** Gemini analyzes complex user needs and maps a logistics plan across stores, restaurants, and parking zones.
- **Beyond Chat Action:** Automatically performs live database actions (such as reserving a restaurant table and decreasing availability in Atlas) without human friction.
- **Data Grounding:** Real-time context handling using MongoDB collections (`stores_inventory`, `restaurants_venues`, `mall_map_nodes`).

### 🛠️ Tech Stack
- **AI Engine:** Gemini 2.5 Flash
- **Database:** MongoDB Atlas (Cloud Cluster)
- **Backend:** Node.js, Express, Model Context Protocol (MCP) SDK
🛠️ Tech Stack

AI Engine: Gemini 2.5 Flash
Database: MongoDB Atlas (Cloud Cluster)
Backend: Node.js, Express, Model Context Protocol (MCP) SDK

### 🛠️ Arquitectura Técnica y Validación
MallCore implementa una arquitectura de **Backend-First** utilizando:

* **Orquestación:** Vertex AI Agent Builder con agentes jerárquicos.
* **Conectividad:** Servidor MCP (Model Context Protocol) nativo, desplegado mediante túnel seguro (ngrok) para conexión en tiempo real.
* **Persistencia:** MongoDB Atlas para la gestión transaccional de inventarios, restaurantes y parqueaderos.
* **Evidencia de Integración:** La comunicación entre el registro de agentes de Google y el backend está validada mediante protocolo SSE (Server-Sent Events) con respuesta `200 OK`.

### 🎥 Demostración
La lógica de negocio ha sido validada mediante el procesamiento directo de consultas MCP y logs de conexión activa. La arquitectura está lista para integrarse con cualquier frontend mediante la API de Vertex AI.
