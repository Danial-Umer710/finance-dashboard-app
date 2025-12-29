# Finance Dashboard App

A full-stack personal finance tracking dashboard built with **React (Vite)**, **Flask**, **SQLite**, **Nginx**, and **Docker**.  
This app helps users log income and expenses, categorize transactions, view insights through charts, and switch currencies using real-time conversion rates.

---

## Features

- Add, edit, and delete transactions
- Separate **income** and **expense** categories
- Currency switching with automatic conversion:
  - `1 EUR = 393 HUF`, `1 USD = 400 HUF` (configurable)
- Expense summary pie chart by category (up to 2 decimals for EUR values)
- Filter transactions by:
  - `All`, `Income`, `Expense`
- Responsive UI for all screen sizes
- Error handling & API validation
- CORS enabled for backend communication
- Dockerized services for easy local and cloud deployment

---

## Tech Stack

### Frontend
- React + Vite
- Recharts for data visualization
- Bootstrap for layout & responsiveness

### Backend
- Flask (Python)
- SQLite for database storage
- REST API endpoints (`GET, POST, PUT, DELETE`)

### Deployment & DevOps
- Nginx reverse proxy
- Docker & Docker-Compose
- AWS EC2 compatible deployment

---

## Project Structure

```
finance-dashboard-app/
│── frontend/         (React UI)
│── backend/          (Flask API + SQLite DB)
│── nginx/            (Nginx config)
│── docker-compose.yml
│── README.md
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/api/transactions` | Fetch all transactions |
| POST   | `/api/transactions` | Add a new transaction |
| PUT    | `/api/transactions/<id>` | Edit a transaction |
| DELETE | `/api/transactions/<id>` | Delete a transaction |
| GET    | `/api/health` | Service health check |

---

## Setup Instructions (Local)

### 1. Clone the repo
```
git clone <repo-url>
cd finance-dashboard-app
```

### 2. Run using Docker-Compose
```
docker-compose up --build
```

### 3. Access the app
```
http://localhost
```

---

## Setup Without Docker

### Backend
```
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python app.py
```

### Frontend
```
cd frontend
npm install
npm run dev -- --host
```

---

## Deployment Notes

- The project is Docker-ready and can be deployed on **AWS EC2**.
- Ensure security group allows:
  - `Port 80 (HTTP)`
  - `Port 5000 (Backend API)` if accessed directly
  - `Port 5173 (Vite Dev Server)` for testing
- Nginx handles routing for `/` → frontend and `/api` → backend.

---

## Future Enhancements (Optional)

- Category-wise analytics charts
- CI/CD pipeline integration (Jenkins, GitHub Actions, or AWS CodePipeline)
- Kubernetes deployment
- UI redesign & animations

---

## License

This project is for learning and portfolio purposes.

---

### Built with effort ⚡ and a lot of debugging.
