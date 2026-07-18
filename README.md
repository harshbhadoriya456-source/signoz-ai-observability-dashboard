# CareFlow AI 🩺

CareFlow AI is an interactive, modern healthcare workflow prototype designed to demonstrate full-stack observability using **OpenTelemetry** and **SigNoz**. It simulates an AI-assisted diagnostic screening pipeline, tracking medical requests from intake validation through machine learning model inference, physician sign-off, and notification delivery.

> [!NOTE]
> This is a simulation sandbox designed for hackathons to highlight OTel tracing. It is not an actual clinical prediction system.

---

## 🏗️ Architecture

```mermaid
graph TD
    Client[Next.js Client Dashboard] -->|REST API| API[FastAPI Gateway]
    
    subgraph FastAPI Backend [Port 8000]
        API -->|1. /upload| UP[Upload Report]
        API -->|2. /validate| VAL[Integrity Check]
        API -->|3. /analysis| AI[AI Diagnostic Inference]
        API -->|4. /doctor| DOC[Doctor Approval Queue]
        API -->|5. /notify| NOT[SMS/Secure Portal Notification]
    end

    subgraph Observability Stack
        UP & VAL & AI & DOC & NOT -->|OpenTelemetry Spans| Tracer[Tracer Provider]
        Tracer -->|OTLP Exporter gRPC| SigNoz[SigNoz / Jaeger Collector :4317]
    end
```

---

## 🛠️ Tech Stack

- **Frontend**: Next.js 16 (App Router), TypeScript, Tailwind CSS, Framer Motion, Recharts, Lucide Icons.
- **Backend**: FastAPI (Python 3.9+), Uvicorn.
- **Observability**: OpenTelemetry Python SDK, OTLP Span Exporter.

---

## 🚀 Setup & Execution

### 1. Run the Backend

Navigate to the `Backend` directory and install the requirements:

```bash
cd Backend
pip install -r requirements.txt
```

Run the FastAPI application with Uvicorn:

```bash
uvicorn main:app --reload --port 8000
```

The API will be available at [http://localhost:8000](http://localhost:8000). Swagger documentation is interactive at [http://localhost:8000/docs](http://localhost:8000/docs).

### 2. Run the Frontend

From the root directory, install dependencies:

```bash
npm install
```

Run the Next.js development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to access the interactive dashboard.

---

## 📊 OpenTelemetry Instrumentation

Every backend endpoint is instrumented with custom tracer spans using the OpenTelemetry SDK:

```python
from opentelemetry import trace

tracer = trace.get_tracer(__name__)

with tracer.start_as_current_span("AI Diagnostic Analysis") as span:
    span.set_attribute("patient.id", patient_id)
    span.set_attribute("ai.risk_score", risk_score)
```

### Trace Flow Summary

1. **Upload Span**: Starts trace; records patient profile metadata attributes.
2. **Validation Span**: Child span assessing checksums and schema conformances.
3. **AI Analysis Span**: Measures model inference runtime; logs risk probabilities.
4. **Doctor Review Span**: Traces decision queue latencies.
5. **Notification Span**: Records outbound communication handshakes.

Traces are automatically batched and exported via gRPC (`OTLPSpanExporter`) to `http://localhost:4317`. If a local OTel agent (such as SigNoz or Jaeger) is running, these traces are instantly queryable in their respective dashboards.

---

## 🔮 Future Improvements

- **Database Persistence**: Integration of databases like PostgreSQL/MongoDB to store diagnostic trace history.
- **Distributed Spans**: Implement distributed context propagation across separate Dockerized microservices.
- **Log Correlation**: Connect trace IDs with structured loggers (e.g., structlog) for unified diagnostic searching.
