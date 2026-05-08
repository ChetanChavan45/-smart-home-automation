# Smart Home Automation System

## Features
- Device Management
- Automation Rules
- Event-driven Execution
- Real-time Updates
- Device History
- Rule Engine
- FastAPI Backend
- React Dashboard

## Tech Stack
- FastAPI
- Python
- React
- TailwindCSS
- WebSocket

## Project Structure
The project is divided into two main components:
- `backend/`: Contains the FastAPI application. It is organized into `models`, `schemas`, `routes`, `services`, `engine`, and `websocket` directories to follow Clean Architecture principles. It uses an in-memory storage system combined with a robust Automation Engine to process rules and execute state changes.
- `frontend/`: Contains the React + Vite application. Structured into `components`, `services`, and top-level pages. It utilizes Axios for API calls, TailwindCSS for styling, and native WebSockets for real-time reactivity without page refreshes.

## Backend Setup
Navigate into the `backend` folder and run the following commands to get the server running:

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload
```
*The server will be available at http://127.0.0.1:8000*

## Frontend Setup
Navigate into the `frontend` folder and run the following commands to get the dashboard running:

```bash
npm install
npm run dev
```
*The frontend will be available at http://localhost:5173*

## API Endpoints
The following primary endpoints are available in the backend:
- `GET /devices` - Retrieve all registered devices.
- `POST /devices` - Create or register a new device.
- `POST /devices/{device_id}/control` - Manually update the state of a device.
- `GET /rules` - Retrieve all automation rules.
- `POST /rules` - Create a new automation rule.
- `GET /devices/{device_id}/history` - Fetch the historical state changes of a device.
- `POST /simulate-trigger/{device_id}` - Force a simulated trigger on a specific device.

## Automation Flow Example
The Smart Home engine processes rules instantly based on events.
**Example Scenario:**
*IF Kitchen Motion Sensor detects motion*
*THEN Living Room Light turns ON automatically*

When the motion sensor is triggered via the frontend, the backend evaluates the active rule, detects the match, instantly updates the light's state, and broadcasts both changes back to the frontend via WebSockets in real-time.

## Screenshots Section
![Dashboard Placehoder](/docs/screenshots/dashboard.png)
*Dashboard Overview*

![Swagger Docs Placeholder](/docs/screenshots/swagger.png)
*Swagger Documentation*

![Rule Creation Placeholder](/docs/screenshots/rule-creation.png)
*Rule Creation Form*

![Automation Demo Placeholder](/docs/screenshots/automation-demo.png)
*Live Automation Execution*

## Future Improvements
- Database integration
- Authentication
- MQTT support
- Advanced scheduling

