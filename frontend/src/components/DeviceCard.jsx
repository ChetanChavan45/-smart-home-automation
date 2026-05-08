import React from 'react';
import { Power, Thermometer, Sun, Wind, Activity } from 'lucide-react';
import { updateDevice } from '../services/api';

const DeviceCard = ({ device, onClickHistory }) => {
    const handlePowerToggle = () => {
        const newState = { power: device.current_state.power === 'on' ? 'off' : 'on' };
        updateDevice(device.device_id, newState);
    };

    const handleSliderChange = (key, value) => {
        updateDevice(device.device_id, { [key]: parseInt(value) });
    };

    const handleMotionSimulate = () => {
        updateDevice(device.device_id, { motion: !device.current_state.motion });
    };

    const getIcon = () => {
        switch (device.type) {
            case 'light': return <Sun className="w-6 h-6" />;
            case 'fan': return <Wind className="w-6 h-6" />;
            case 'sensor': return <Activity className="w-6 h-6" />;
            case 'ac': return <Thermometer className="w-6 h-6" />;
            default: return <Power className="w-6 h-6" />;
        }
    };

    return (
        <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700 flex flex-col gap-4 relative overflow-hidden group">
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="font-semibold text-lg text-white">{device.name}</h3>
                    <p className="text-gray-400 text-sm">{device.room}</p>
                </div>
                <div className={`p-2 rounded-full ${device.current_state.power === 'on' || device.current_state.motion ? 'bg-blue-500/20 text-blue-400' : 'bg-gray-700 text-gray-400'}`}>
                    {getIcon()}
                </div>
            </div>

            <div className="mt-4 flex flex-col gap-3">
                {device.type === 'sensor' ? (
                    <button
                        onClick={handleMotionSimulate}
                        className={`w-full py-2 rounded-lg font-medium transition-colors ${device.current_state.motion ? 'bg-red-500 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
                    >
                        {device.current_state.motion ? 'Motion Detected' : 'No Motion'}
                    </button>
                ) : (
                    <div className="flex items-center justify-between">
                        <span className="text-gray-400 text-sm">Power</span>
                        <button
                            onClick={handlePowerToggle}
                            className={`w-14 h-7 rounded-full relative transition-colors ${device.current_state.power === 'on' ? 'bg-blue-500' : 'bg-gray-600'}`}
                        >
                            <div className={`w-5 h-5 bg-white rounded-full absolute top-1 transition-all ${device.current_state.power === 'on' ? 'left-8' : 'left-1'}`} />
                        </button>
                    </div>
                )}

                {device.current_state.brightness !== undefined && (
                    <div className="flex flex-col gap-1">
                        <div className="flex justify-between text-xs text-gray-400">
                            <span>Brightness</span>
                            <span>{device.current_state.brightness}%</span>
                        </div>
                        <input
                            type="range"
                            min="0"
                            max="100"
                            value={device.current_state.brightness}
                            onChange={(e) => handleSliderChange('brightness', e.target.value)}
                            className="w-full h-2 bg-blue-500 rounded-lg appearance-none cursor-pointer"
                        />
                    </div>
                )}

                {device.current_state.temperature !== undefined && (
                    <div className="flex flex-col gap-1">
                        <div className="flex justify-between text-xs text-gray-400">
                            <span>Temperature</span>
                            <span>{device.current_state.temperature}°C</span>
                        </div>
                        <input
                            type="range"
                            min="16"
                            max="30"
                            value={device.current_state.temperature}
                            onChange={(e) => handleSliderChange('temperature', e.target.value)}
                            className="w-full h-2 bg-blue-500 rounded-lg appearance-none cursor-pointer"
                        />
                    </div>
                )}
            </div>

            <button 
                onClick={() => onClickHistory(device.device_id)}
                className="mt-4 text-sm text-blue-400 hover:text-blue-300 flex justify-center w-full py-1 border border-blue-400/30 rounded"
            >
                View History
            </button>
        </div>
    );
};

export default DeviceCard;
