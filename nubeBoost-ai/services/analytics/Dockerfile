FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
# Optional: install categorization dependencies if the file exists
COPY requirements-categorization.txt ./
RUN pip install --no-cache-dir -r requirements-categorization.txt || true
COPY . .
RUN pip install --no-cache-dir -e .
CMD ["uvicorn", "src.api:app", "--host", "0.0.0.0", "--port", "8000"]
