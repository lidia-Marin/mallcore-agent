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
