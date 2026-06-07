const express = require("express");
const app = express();
app.use(express.json());
const eventRoutes = require("./routes/eventRoutes");
const registrationRoutes = require("./routes/registrationRoutes");
app.use("/events", eventRoutes);
app.use("/registrations", registrationRoutes);
app.listen(3000, () =>
{
    console.log("Server running on port 3000");
});
