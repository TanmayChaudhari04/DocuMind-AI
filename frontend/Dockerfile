# Use Node 18 Alpine (lightweight)
FROM node:18-alpine

WORKDIR /app

# Copy package files and install dependencies
COPY package.json package-lock.json ./
RUN npm install

# Copy the rest of the code
COPY . .

# Expose Next.js default port
EXPOSE 3000

# Start the dev server
CMD ["npm", "run", "dev"]