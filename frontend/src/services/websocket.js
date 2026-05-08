export class WebSocketService {
    constructor() {
        this.ws = null;
        this.listeners = [];
    }

    connect() {
        this.ws = new WebSocket('ws://localhost:8000/ws/devices');
        
        this.ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            this.listeners.forEach(listener => listener(data));
        };

        this.ws.onclose = () => {
            setTimeout(() => this.connect(), 1000);
        };
    }

    addListener(callback) {
        this.listeners.push(callback);
        return () => {
            this.listeners = this.listeners.filter(l => l !== callback);
        };
    }

    disconnect() {
        if (this.ws) {
            this.ws.close();
        }
    }
}

export const wsService = new WebSocketService();
