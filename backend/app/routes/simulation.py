from fastapi import APIRouter, HTTPException
from typing import Dict, Any
from app.engine.automation import engine
from app.schemas.device import DeviceUpdate

router = APIRouter()

@router.post("/simulate-trigger/{device_id}")
async def simulate_trigger(device_id: str, update: DeviceUpdate):
    if device_id not in engine.devices:
        raise HTTPException(status_code=404, detail="Device not found")
        
    await engine.update_device_state(device_id, update.state, is_manual=True)
    return {"message": "Simulated trigger successfully executed"}

@router.post("/simulate-time")
async def simulate_time(minutes: int):
    await engine.simulate_time(minutes)
    return {"message": f"Time fast-forwarded by {minutes} minutes"}

@router.post("/undo")
async def undo_action():
    success = await engine.undo_last_action()
    if not success:
        raise HTTPException(status_code=400, detail="No actions to undo")
    return {"message": "Last manual action undone"}
