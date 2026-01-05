# Use lightweight Node.js LTS image
FROM node:18-alpine

# Create app directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Expose WebSocket port
EXPOSE 6000

# Start Chat Service
CMD ["node", "src/index.js"]
