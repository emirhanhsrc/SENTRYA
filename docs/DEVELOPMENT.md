# LOCAL DEVELOPMENT GUIDE

## Running Components Locally

### 1. Spring Boot Backend
```bash
cd backend
mvn spring-boot:run
```
Backend will start on `http://localhost:8080`.

### 2. AI Multimodal Service
```bash
cd ai-service
pip install -r requirements.txt
export GEMINI_API_KEY="your_api_key"
uvicorn main:app --host 0.0.0.0 --port 8090 --reload
```

### 3. Frontend Web Console
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000` in Google Chrome or any modern browser.
