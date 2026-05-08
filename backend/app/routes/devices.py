from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any
from app.schemas.device import DeviceCreate, DeviceUpdate
from app.models.device import Device
from app.engine.automation import engine

router = APIRouter()

@router.get("/devices", response_model=List[Dict[str, Any]])
async def get_devices():
    return [d.to_dict() for d in engine.devices.values()]

@router.post("/devices", response_model=Dict[str, Any])
async def create_device(device: DeviceCreate):
    if device.device_id in engine.devices:
        raise HTTPException(status_code=400, detail="Device already exists")
    
    new_device = Device(
        device_id=device.device_id,
        name=device.name,
        device_type=device.type,
        room=device.room,
        current_state=device.current_state
    )
    engine.add_device(new_device)
    return new_device.to_dict()

@router.post("/devices/{device_id}/control", response_model=Dict[str, Any])
async def control_device(device_id: str, update: DeviceUpdate):
    if device_id not in engine.devices:
        raise HTTPException(status_code=404, detail="Device not found")
    
    await engine.update_device_state(device_id, update.state, is_manual=True)
    return engine.get_device(device_id).to_dict()

@router.get("/devices/{device_id}/history", response_model=List[Dict[str, Any]])
async def get_device_history(device_id: str, limit: int = 50):
    if device_id not in engine.devices:
        raise HTTPException(status_code=404, detail="Device not found")
        
    device = engine.get_device(device_id)
    history = device.history[-limit:]
    return history
