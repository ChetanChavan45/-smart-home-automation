import React, { useEffect, useState } from 'react';
import { getDevices, getRules } from './services/api';
import { wsService } from './services/websocket';
import DeviceGrid from './components/DeviceGrid';
import RuleCreationPanel from './components/RuleCreationPanel';
import LiveActivityFeed from './components/LiveActivityFeed';
import SimulationControls from './components/SimulationControls';
import HistoryModal from './components/HistoryModal';
import { Home, AlertCircle, Loader2 } from 'lucide-react';

function App() {
  const [devices, setDevices] = useState([]);
  const [rules, setRules] = useState([]);
  const [activities, setActivities] = useState([]);
  const [historyDeviceId, setHistoryDeviceId] = useState(null);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      setError(null);
      const devs = await getDevices();
      setDevices(devs);
      const rls = await getRules();
      setRules(rls);
    } catch (e) {
      setError("Failed to connect to the Smart Home Backend. Please ensure the server is running on port 8000.");
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
    wsService.connect();

    const cleanup = wsService.addListener((message) => {
      const newActivity = { ...message, timestamp: Date.now() };
      setActivities(prev => [newActivity, ...prev].slice(0, 50));

      if (message.type === 'DEVICE_UPDATED') {
        setDevices(prev => prev.map(d => d.device_id === message.device.device_id ? message.device : d));
      }
    });

    return () => {
      cleanup();
      wsService.disconnect();
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans p-6 selection:bg-blue-500/30">
      <header className="flex items-center gap-3 mb-8 border-b border-gray-800 pb-4">
        <Home className="w-8 h-8 text-blue-500" />
        <h1 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
          Smart Home Dashboard
        </h1>
      </header>

      {error ? (
        <div className="bg-red-500/10 border border-red-500 text-red-400 p-4 rounded-xl flex items-center gap-3 shadow-lg">
          <AlertCircle className="w-6 h-6" />
          <p>{error}</p>
          <button onClick={fetchInitialData} className="ml-auto bg-red-500/20 hover:bg-red-500/30 px-4 py-2 rounded transition-colors">Retry</button>
        </div>
      ) : loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-blue-500 gap-4">
          <Loader2 className="w-12 h-12 animate-spin" />
          <p className="text-gray-400 font-medium">Connecting to Home Network...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 flex flex-col gap-6">
            <DeviceGrid devices={devices} onHistoryClick={setHistoryDeviceId} />
            <RuleCreationPanel devices={devices} onRuleCreated={fetchInitialData} />
          </div>
          <div className="flex flex-col gap-6">
            <LiveActivityFeed activities={activities} />
            <SimulationControls />
            
            <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg flex flex-col gap-3">
               <h2 className="text-xl font-bold text-white flex items-center gap-2">
                 Active Automations
                 <span className="bg-purple-500/20 text-purple-400 text-xs px-2 py-1 rounded-full">{rules.length}</span>
               </h2>
               <div className="h-48 overflow-y-auto pr-2 flex flex-col gap-2">
                 {rules.length === 0 ? <p className="text-gray-500 text-sm">No rules active.</p> : (
                   rules.map(r => (
                     <div key={r.rule_id} className="bg-gray-700 p-3 rounded-lg text-sm flex justify-between items-center border-l-4 border-purple-500 hover:bg-gray-600 transition-colors shadow-sm">
                        <span className="font-semibold">{r.name}</span>
                        <span className="text-gray-400 bg-gray-800 px-2 py-1 rounded text-xs">Prio: {r.priority}</span>
                     </div>
                   ))
                 )}
               </div>
            </div>
          </div>
        </div>
      )}

      {historyDeviceId && <HistoryModal deviceId={historyDeviceId} onClose={() => setHistoryDeviceId(null)} />}
    </div>
  );
}

export default App;
