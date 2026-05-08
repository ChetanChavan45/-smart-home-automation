import React, { useState } from 'react';
import { simulateTime, undoAction } from '../services/api';
import { Clock, Undo2 } from 'lucide-react';

const SimulationControls = () => {
    const [minutes, setMinutes] = useState(60);

    const handleSimulate = async () => {
        await simulateTime(minutes);
    };

    const handleUndo = async () => {
        try {
            await undoAction();
        } catch (e) {
            alert('Nothing to undo');
        }
    };

    return (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg text-white flex flex-col gap-4">
            <h2 className="text-xl font-bold">Simulation & Controls</h2>
            
            <div className="flex items-center gap-4">
                <input 
                    type="number" 
                    value={minutes} 
                    onChange={e => setMinutes(e.target.value)} 
                    className="bg-gray-700 p-2 rounded w-24 text-center"
                />
                <span className="text-gray-400">minutes</span>
                
                <button onClick={handleSimulate} className="bg-purple-600 hover:bg-purple-500 text-white p-2 rounded flex items-center gap-2 transition-colors">
                    <Clock className="w-4 h-4" /> Fast Forward
                </button>
            </div>

            <button onClick={handleUndo} className="bg-orange-600 hover:bg-orange-500 text-white p-2 rounded flex items-center justify-center gap-2 transition-colors w-full mt-2">
                <Undo2 className="w-4 h-4" /> Undo Last Action
            </button>
        </div>
    );
};

export default SimulationControls;
