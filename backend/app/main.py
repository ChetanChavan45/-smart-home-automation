from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import asyncio
import logging

from app.routes import devices, rules, simulation
from app.websocket.manager import manager
from app.engine.automation import engine
from app.models.device import Device
from app.models.rule import Rule

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# FastAPI Application Initialization with Metadata
app = FastAPI(
    title="Smart Home Automation API",
    description="A complete production-quality Full Stack Smart Home Automation System API",
    version="1.0.0",
    docs_url="/docs",  # Ensure swagger UI is available at /docs
    redoc_url="/redoc"
)

# Configure CORS Middleware for Frontend Connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins in development
    allow_credentials=True,
    allow_methods=["*"],  # Allows all HTTP methods (GET, POST, DELETE, etc.)
    allow_headers=["*"],  # Allows all headers
)

# Include API Routers
app.include_router(devices.router, tags=["Devices"])
app.include_router(rules.router, tags=["Rules"])
app.include_router(simulation.router, tags=["Simulation"])

# --- Core Application Routes ---

@app.get("/", tags=["Core"])
async def root_endpoint():
    """Root endpoint to check if the API is online."""
    return {
        "message": "Smart Home Automation API Running Successfully",
        "status": "online"
    }

@app.get("/health", tags=["Core"])
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy"
    }

# --- WebSocket Route ---

@app.websocket("/ws/devices")
async def websocket_endpoint(websocket: WebSocket):
    """WebSocket endpoint for real-time device updates."""
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            # Handle incoming client messages if any
    except WebSocketDisconnect:
        manager.disconnect(websocket)

# --- Application Startup Event ---

@app.on_event("startup")
async def startup_event():
    """Runs when the FastAPI server starts up."""
    logger.info("Smart Home Automation Backend Started")
    
    # Preload sample devices
    sample_devices = [
        Device(device_id="light_living_room", name="Living Room Light", device_type="light", room="Living Room", current_state={"power": "off", "brightness": 100}),
        Device(device_id="fan_bedroom", name="Bedroom Fan", device_type="fan", room="Bedroom", current_state={"power": "off", "speed": 1}),
        Device(device_id="sensor_kitchen", name="Kitchen Motion Sensor", device_type="sensor", room="Kitchen", current_state={"motion": False}),
        Device(device_id="ac_smart", name="Smart AC", device_type="ac", room="Living Room", current_state={"power": "off", "temperature": 22})
    ]
    for d in sample_devices:
        engine.add_device(d)

    # Create sample rule
    sample_rule = Rule(
        rule_id="rule_kitchen_light",
        name="Auto Living Room Light",
        priority=5,
        conditions=[
            {
                "device_id": "sensor_kitchen",
                "key": "motion",
                "operator": "==",
                "value": True
            }
        ],
        logic="AND",
        actions=[
            {
                "device_id": "light_living_room",
                "action": "set",
                "params": {
                    "power": "on"
                }
            }
        ]
    )
    engine.add_rule(sample_rule)
