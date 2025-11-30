# Use a slim, official Python image
FROM python:3.11-slim

# Set the working directory inside the container
WORKDIR /usr/src/app

# Copy the requirements file and install dependencies first
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the application code
# We copy the 'app' directory contents to the working directory's 'app' folder
COPY backend/app ./app

# Expose the port where the FastAPI app will run
EXPOSE 8000