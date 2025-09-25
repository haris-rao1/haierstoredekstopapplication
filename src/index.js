import  app  from "./app.js"
import connectDB from "./db/index.js";
// Start the server
const PORT =  3000;

console.log(` Starting server on port ${PORT}`);
connectDB()
  .then(() => {
    console.log("MongoDB connected, starting Express...");
    app.listen(PORT, () => {
      console.log("Express running");
    });
  })
  .catch((error) => {
    console.log(`MongoDB connection error: ${error}`);
  });