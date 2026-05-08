import React, { useEffect, useState } from 'react';
import { getDeviceHistory } from '../services/api';
import { X } from 'lucide-react';

const HistoryModal = ({ deviceId, onClose }) => {
    const [history, setHistory] = useState([]);

    useEffect(() => {
        getDeviceHistory(deviceId).then(setHistory);
    }, [deviceId]);

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
            <div className="bg-gray-800 rounded-xl w-full max-w-2xl max-h-[80vh] flex flex-col text-white shadow-2xl">
                <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                    <h2 className="text-xl font-bold">Device History</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white">
                        <X className="w-6 h-6" />
                    </button>
                </div>
                <div className="p-4 overflow-y-auto flex-1">
                    {history.length === 0 ? (
                        <div className="text-gray-500 text-center py-10">No history available.</div>
                    ) : (
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-900 text-gray-400">
                                <tr>
                                    <th className="p-3 rounded-tl-lg">Time</th>
                                    <th className="p-3 rounded-tr-lg">State</th>
                                </tr>
                            </thead>
                            <tbody>
                                {history.map((h, i) => (
                                    <tr key={i} className="border-b border-gray-700/50">
                                        <td className="p-3">{new Date(h.timestamp * 1000).toLocaleString()}</td>
                                        <td className="p-3"><pre className="text-xs text-blue-300">{JSON.stringify(h.state, null, 2)}</pre></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default HistoryModal;
