import React from 'react';

const LiveActivityFeed = ({ activities }) => {
    return (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg text-white">
            <h2 className="text-xl font-bold mb-4">Live Activity Feed</h2>
            <div className="h-64 overflow-y-auto flex flex-col gap-2">
                {activities.length === 0 ? (
                    <div className="text-gray-500 text-sm">No activity yet...</div>
                ) : (
                    activities.map((act, idx) => (
                        <div key={idx} className={`p-3 rounded-lg text-sm border-l-4 ${act.type === 'RULE_EXECUTED' ? 'bg-green-900/20 border-green-500' : 'bg-blue-900/20 border-blue-500'}`}>
                            <span className="text-gray-400 mr-2">{new Date(act.timestamp).toLocaleTimeString()}</span>
                            {act.type === 'RULE_EXECUTED' ? (
                                <span>Rule <span className="font-semibold text-green-400">{act.rule_name}</span> executed action on <span className="font-semibold">{act.target}</span></span>
                            ) : (
                                <span>Device <span className="font-semibold text-blue-400">{act.device.name}</span> updated</span>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default LiveActivityFeed;
