Medical Diagnosis Portal Backend (Express + MongoDB)

Features
- JWT auth with roles (admin/doctor/patient)
- Image upload (multer) to local disk
- AI analysis via OpenAI Responses API (Vision) with structured JSON
- Real-time updates via Socket.io (inferenceUpdate events to patient room)
- Annotations CRUD
- PDF report generation (pdfkit)

Quick Start
1) cp .env.example .env and set values
2) yarn install
3) yarn dev

API (all prefixed with /api)
- POST /auth/register {name,email,password,role}
- POST /auth/login {email,password} -> {token}
- POST /images/upload (doctor only) multipart {file, patientId}
- POST /images/:id/analyze (doctor only)
- GET  /images
- GET  /images/:id
- POST /annotations/:imageId (doctor only) {annotations:[{x,y,width,height,label,note}]}
- GET  /annotations/:imageId
- GET  /reports/:imageId/pdf -> PDF

Socket.io
- Client: socket.emit('joinRoom', userId)
- Server emits: io.to(userId).emit('inferenceUpdate', {status, imageId, result?})

Notes
- Model configurable via OPENAI_VISION_MODEL (default gpt-4o-mini)
- Upload dir: /uploads, Reports dir: /reports (configurable)
