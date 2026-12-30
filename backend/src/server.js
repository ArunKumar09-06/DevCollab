require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db.js");

const port = process.env.PORT || 5000;

const StartServer = async () => {
  try {
    if (!process.env.MONGO_URL) {
      throw new Error("MONGO_URL must be configured before starting the server");
    }
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET must be configured before starting the server");
    }

    await connectDB();

    app.listen(port, "0.0.0.0", () => {
      console.log(`Server running on ${port}`);
    });
  } catch (error) {
    console.error("Failed to start the server: ", error);
    process.exitCode = 1;
  }
};

StartServer();
