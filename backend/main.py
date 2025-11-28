from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import cv2
import numpy as np
import base64
from ai_engine import AIEvaluator

app = FastAPI()

# Izinkan CORS agar frontend (port 3000/5173) bisa akses backend (port 8000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ai_evaluator = AIEvaluator()

@app.get("/")
def read_root():
    return {"status": "AI Server is Running"}

@app.websocket("/ws/analyze")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    print("Client connected")
    try:
        while True:
            # 1. Terima data (String base64 image) dari frontend
            data = await websocket.receive_text()
            
            # 2. Decode base64 ke OpenCV Image
            # Format data biasanya: "data:image/jpeg;base64,/9j/4AAQ..."
            if "base64," in data:
                img_str = data.split("base64,")[1]
            else:
                img_str = data
                
            image_bytes = base64.b64decode(img_str)
            nparr = np.frombuffer(image_bytes, np.uint8)
            frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

            if frame is None:
                continue

            # 3. Proses AI
            metrics = ai_evaluator.calculate_metrics(frame)

            # 4. Kirim balik JSON ke frontend
            await websocket.send_json(metrics)

    except WebSocketDisconnect:
        print("Client disconnected")
    except Exception as e:
        print(f"Error: {e}")
        await websocket.close()

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)