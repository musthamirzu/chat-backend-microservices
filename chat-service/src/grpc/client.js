const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
const path = require("path");

const packageDef = protoLoader.loadSync(
  path.join(__dirname, "auth.proto"),
  {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true
  }
);

const grpcObj = grpc.loadPackageDefinition(packageDef);
const authPackage = grpcObj.auth;

const client = new authPackage.AuthService(
  "auth-service:50051", 
  grpc.credentials.createInsecure()
);

function validateToken(token) {
  return new Promise((resolve, reject) => {
    console.log("gRPC ValidateToken called");

    client.ValidateToken({ token }, (err, response) => {
      if (err) {
        console.error("gRPC error:", err.message);
        return reject(err);
      }

      console.log("gRPC success, userId:", response.userId);
      resolve(response.userId);
    });
  });
}

module.exports = validateToken;
