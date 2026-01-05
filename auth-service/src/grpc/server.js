const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
const path = require("path");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET;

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

function validateToken(call, callback) {
  try {
    const decoded = jwt.verify(call.request.token, JWT_SECRET);
    callback(null, { userId: decoded.userId });
  } catch (err) {
    callback({
      code: grpc.status.UNAUTHENTICATED,
      message: "Invalid token"
    });
  }
}

function startGrpcServer() {
  const server = new grpc.Server();

  server.addService(authPackage.AuthService.service, {
    ValidateToken: validateToken
  });

  server.bindAsync(
    "0.0.0.0:50051",
    grpc.ServerCredentials.createInsecure(),
    () => {
      console.log(" Auth gRPC running on 50051");
      server.start();
    }
  );
}

module.exports = startGrpcServer;
