# Use a slim, official Python image
FROM python:3.11-slim

# Set the working directory inside the container
WORKDIR /usr/src/app

# Install system dependencies (ffmpeg) FIRST so they are cached
# We also clean up the apt cache to keep the image small
RUN apt-get update && apt-get install -y ffmpeg && rm -rf /var/lib/apt/lists/*

# Copy the requirements file and install Python dependencies
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the application code
COPY backend/app ./app

# Expose the port where the FastAPI app will run
EXPOSE 8000