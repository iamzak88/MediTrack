# MediTrack

MediTrack is an AI-enabled pharmaceutical inventory and supply chain tracking system built to reduce stockouts, expiry-related losses, and abnormal transaction activity. The project combines a React dashboard, a Node.js API, MongoDB-based inventory management, and a Python FastAPI ML microservice for forecasting, risk scoring, and anomaly detection.

## Why MediTrack

In real pharmacy and hospital environments, inventory is often managed with fixed thresholds and manual monitoring. That creates three common operational problems:

- medicines run out during sudden demand spikes
- batches expire before they are consumed
- unusual stock movement is detected too late

MediTrack addresses these issues by combining day-to-day inventory workflows with AI/ML-driven decision support.

## Core Features

- JWT authentication with role-based access control for admin, pharmacist, and distributor users
- inventory CRUD with batch, supplier, expiry date, threshold, location, and price tracking
- supply chain transaction logging with QR-style transaction identifiers
- smart alerts for low stock, high expiry risk, and anomalous transaction behavior
- dashboard charts for demand forecasting, stock distribution, expiry risk distribution, and recent activity
- dark mode support with toggle switch

## AI/ML Features

### 1. Demand Forecasting

- Algorithm: SARIMA / SARIMAX
- Input: historical daily sales per drug
- Output: next-day demand forecast with lower and upper confidence bounds
- Purpose: helps pharmacies estimate reorder needs before stockouts happen

### 2. Expiry Risk Prediction

- Algorithm: Random Forest classifier
- Input features:
  - `days_until_expiry`
  - `stock_cover_days`
  - `units_at_risk`
- Output: `LOW`, `MEDIUM`, or `HIGH` expiry risk
- Purpose: highlights batches that may expire before they can be consumed

### 3. Anomaly Detection

- Algorithm: Isolation Forest
- Input: recent transaction or sales quantities for a drug
- Output: anomaly flag and flagged points
- Purpose: detects suspicious spikes, unusual dispatches, or possible data entry issues

### 4. Data Preprocessing

- Pandas-based reshaping from wide sales tables into long time-series format
- daily resampling by drug
- stationarity check using the Augmented Dickey-Fuller test
- differencing when required before time-series modeling

## Real-World Usage

MediTrack is relevant for:

- hospital pharmacies managing high-volume medicine stock
- retail pharmacy chains tracking demand and expiry across branches
- distributors monitoring movement between warehouses and hubs
- healthcare operators trying to reduce inventory waste and improve traceability

Practical value:

- reduces stockouts by forecasting likely demand
- reduces expiry waste by identifying slow-moving high-risk batches
- improves supply chain visibility through transaction tracking and alerts
- supports earlier investigation of abnormal movement patterns

## Tech Stack

### Frontend

- React 18
- React Router v6
- Tailwind CSS
- Recharts
- Axios
- Vite

### Backend

- Node.js
- Express.js
- Mongoose
- MongoDB
- JWT authentication
- bcryptjs
- cookie-parser
- CORS

### ML Service

- Python 3
- FastAPI
- pandas
- numpy
- statsmodels
- scikit-learn
- joblib
- uvicorn

### Development Utilities

- mongodb-memory-server for local fallback when MongoDB is unavailable
- nodemon for backend development

## Project Structure

```text
meditrack/
|- client/       React frontend
|- server/       Express API and business logic
|- ml-service/   FastAPI ML microservice
|- README.md
```

## Monorepo Components

### `client`

- login and registration
- protected routes
- dashboard with KPI cards and charts
- inventory management
- supply chain transaction UI
- alerts screen

### `server`

- auth routes and controllers
- drug inventory APIs
- transaction APIs
- alert APIs
- integration with ML service

### `ml-service`

- demand forecast endpoint
- expiry risk endpoint
- anomaly detection endpoint
- preprocessing utilities

## Demo Credentials

Use any seeded account:

- `admin@meditrack.com` / `password123`
- `pharmacist1@meditrack.com` / `password123`
- `pharmacist2@meditrack.com` / `password123`
- `distributor1@meditrack.com` / `password123`
- `distributor2@meditrack.com` / `password123`

## Environment Variables

### `server/.env`

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/meditrack
JWT_SECRET=change_this_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
ML_SERVICE_URL=http://localhost:8000
```

### `client/.env`

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_ML_BASE_URL=http://localhost:8000
```

## Quick Start

### Prerequisites

- Node.js 18+
- npm
- Python 3.10+
- pip or pip3
- optional: local MongoDB

Note: In development, the backend can fall back to an in-memory MongoDB instance if local MongoDB is not available.

### 1. Clone The Repository

```bash
git clone <your-repo-url>
cd meditrack
```

### 2. Configure Environment Files

Create these files:

- `server/.env`
- `client/.env`

Use the values shown in the Environment Variables section above.

### 3. Install Dependencies

#### Server

```bash
cd server
npm install
cd ..
```

#### Client

```bash
cd client
npm install
cd ..
```

#### ML Service

Windows:

```bash
cd ml-service
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
cd ..
```

macOS / Linux:

```bash
cd ml-service
python3 -m venv .venv
source .venv/bin/activate
pip3 install -r requirements.txt
cd ..
```

## Running The Project

Open three terminals.

### Terminal 1: Backend

```bash
cd server
npm start
```

### Terminal 2: ML Service

Windows:

```bash
cd ml-service
.venv\Scripts\activate
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

macOS / Linux:

```bash
cd ml-service
source .venv/bin/activate
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

### Terminal 3: Frontend

```bash
cd client
npm start -- --host 127.0.0.1 --port 5173
```

Open:

- Frontend: `http://127.0.0.1:5173`
- Backend health: `http://127.0.0.1:5000/api/health`
- ML health: `http://127.0.0.1:8000/health`

## Dataset

This project uses the Kaggle dataset "Pharma Sales Data" by Milan Zdravkovic.

Recommended raw input:

- `salesdaily.csv`

Place the raw CSV as:

- `ml-service/data/pharma_sales.csv`

Then preprocess it:

```python
from utils.preprocess import preprocess_pharma_data
preprocess_pharma_data("data/pharma_sales.csv", "data/cleaned_pharma.csv")
```

The ML service reads:

- `ml-service/data/cleaned_pharma.csv`

## Suggested Presentation Flow

- log in as admin
- show dashboard KPI cards and demand forecast chart
- switch drugs in the forecast dropdown to show live ML behavior
- create a drug with a near expiry date and high stock to trigger expiry risk
- log an unusually large outbound transaction to trigger anomaly detection
- open Alerts page and show the generated alerts

## What Makes This Project Different

- combines operational inventory workflows with ML-driven alerts
- uses separate backend and ML microservices like a real deployment model
- goes beyond fixed thresholds by adding forecasting and anomaly detection
- focuses on actionable pharmacy use cases, not just reporting dashboards

## Future Improvements

- branch-level inventory synchronization
- stronger counterfeit tracking workflows
- richer evaluation metrics for supply chain effectiveness
- model retraining pipelines with real production feedback
