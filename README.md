
# 📁 Real-Time File Sharing App (Spring Boot + WebRTC + Javascript + Docker)

---

## ⭐ Overview

This is a **real-time peer-to-peer file sharing application** built using:

- **Spring Boot** for backend  
- **Thymeleaf** for frontend rendering  
- **JavaScript + WebRTC DataChannel** for file transfer (UDP-like)
- **WebSocket** for signaling  
- **Docker** for containerization  
- **Render** for hosting  

It allows two connected users to share any file instantly through a **P2P connection** without uploading it to the server.

---

## ✨ Features

- 🔗 **P2P File Transfer** using WebRTC DataChannel  
- 📦 **Chunk-based sending** (16KB chunks)  
- 📊 **Real-time progress counters**  
- 🚀 **Fully Dockerized**  
- 🎭 **Thymeleaf integration**  
- 🔥 **WebSocket signaling**  
- 🌍 **Hosted live on Render**  
- 💬 **Supports username display**  

---

## 🧩 Technology Stack

| Layer | Technology |
|------|------------|
| Frontend | HTML, CSS, JavaScript, WebRTC |
| Backend | Spring Boot (Java) |
| Template Engine | Thymeleaf |
| Protocol | WebRTC DataChannel (UDP-like) |
| Signaling Server | WebSocket |
| Deployment | Render |
| Container | Docker |

---

## 🏗️ How It Works

### **1️⃣ Establish WebRTC connection**
- User clicks **Connect**
- Browser sends offer → WebSocket → peer
- Peer sends answer back
- ICE candidates exchanged

### **2️⃣ Data Channels created**
- `localChannel`  
- `remoteChannel`  

### **3️⃣ File Transfer**
- Reads file as `ArrayBuffer`
- Splits into chunks of **16KB**
- Sends metadata:
  ```json
  { "type": "metaData", "filename": "...", "contentType": "..."}
  ```
- sends totalChunks
- send all the chunk index by index.

### **Receiver side**
- First collect all the chunk then merge it and make a blob object with proper content type and make a download link


---
### **Application Live Link**
```bash
https://file-udp.onrender.com/view
```
- After click on the link please wait 50 second. 
- I have hosted this application free so it takes sometime to reach on working state.
- I beg sorry for this small delay.






##🧑‍💻 Author

Shabbir Hassain , 
A passionate Java developer who loves building real-time web applications using Spring Boot.

📫 Contact: shabbirhassain24@gmail.com

🌐 GitHub: https://github.com/Shabbir108349

