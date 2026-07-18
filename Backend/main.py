from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from telemetry import tracer
import time
import random

app = FastAPI(title="CareFlow AI")

# Enable CORS for frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    with tracer.start_as_current_span("System Check"):
        return {
            "status": "CareFlow AI Running",
            "telemetry": "Active",
            "service": "careflow-ai",
            "version": "1.0.0"
        }

@app.get("/upload")
def upload(name: str = "Anonymous", age: int = 45, gender: str = "Other"):
    with tracer.start_as_current_span("Upload Patient Report") as span:
        time.sleep(0.4)
        patient_id = f"PAT-{random.randint(1000, 9999)}"
        span.set_attribute("patient.id", patient_id)
        span.set_attribute("patient.name", name)
        span.set_attribute("patient.age", age)
        return {
            "status": "Success",
            "message": "Medical records upload validated",
            "patient_id": patient_id,
            "name": name,
            "age": age,
            "gender": gender,
            "timestamp": time.time()
        }

@app.get("/validate")
def validate(patient_id: str = "PAT-0000"):
    with tracer.start_as_current_span("Data Validation") as span:
        time.sleep(0.6)
        span.set_attribute("patient.id", patient_id)
        schema_valid = True
        checksum_ok = True
        span.set_attribute("validation.schema", schema_valid)
        span.set_attribute("validation.integrity", checksum_ok)
        return {
            "status": "Success",
            "patient_id": patient_id,
            "validation": {
                "schema_valid": schema_valid,
                "integrity_check": checksum_ok,
                "data_completeness": "100%"
            }
        }

@app.get("/analysis")
def analysis(patient_id: str = "PAT-0000"):
    with tracer.start_as_current_span("AI Diagnostic Analysis") as span:
        # Simulate AI processing delay
        delay = random.uniform(1.2, 2.2)
        time.sleep(delay)
        
        # Determine classification
        risk_score = round(random.uniform(0.1, 0.98), 2)
        risk_level = "High" if risk_score >= 0.7 else "Medium" if risk_score >= 0.4 else "Low"
        
        span.set_attribute("patient.id", patient_id)
        span.set_attribute("ai.risk_score", risk_score)
        span.set_attribute("ai.risk_level", risk_level)
        span.set_attribute("ai.processing_time_sec", delay)
        
        return {
            "status": "Success",
            "patient_id": patient_id,
            "risk_score": risk_score,
            "risk_level": risk_level,
            "ai_confidence": round(random.uniform(85.0, 99.9), 1),
            "findings": [
                "Microcalcifications detected" if risk_score > 0.6 else "No abnormal structural lesions detected",
                "Spiculated margins observed" if risk_score > 0.8 else "Regular benign margins"
            ]
        }

@app.get("/doctor")
def doctor(patient_id: str = "PAT-0000", risk_level: str = "Low"):
    with tracer.start_as_current_span("Doctor Review Queue") as span:
        time.sleep(0.8)
        span.set_attribute("patient.id", patient_id)
        span.set_attribute("review.priority", "Urgent" if risk_level == "High" else "Standard")
        
        action = "Flagged for Biopsy" if risk_level == "High" else "Routine Follow-up" if risk_level == "Medium" else "Discharged"
        
        return {
            "status": "Success",
            "patient_id": patient_id,
            "reviewed_by": "Dr. Sarah Jenkins (M.D.)",
            "action_taken": action,
            "recommendations": "Recommend histopathological analysis" if risk_level == "High" else "Rescreen in 12 months"
        }

@app.get("/notify")
def notify(patient_id: str = "PAT-0000"):
    with tracer.start_as_current_span("Patient Notification Delivery") as span:
        time.sleep(0.5)
        span.set_attribute("patient.id", patient_id)
        span.set_attribute("notification.channel", "SMS/Email Secure Portal")
        
        return {
            "status": "Success",
            "patient_id": patient_id,
            "notification_sent": True,
            "delivery_channel": "Secure Patient App & SMS Gateway",
            "status_code": "DELIVERED"
        }