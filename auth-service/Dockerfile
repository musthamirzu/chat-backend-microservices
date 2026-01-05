# Use lightweight Node.js LTS image
FROM node:18-alpine

# Create app directory inside container
WORKDIR /app

# Copy package.json and package-lock.json first
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy remaining source code
COPY . .

# Expose HTTP and gRPC ports
EXPOSE 5000 50051

# Start the Auth Service
CMD ["node", "src/index.js"]
