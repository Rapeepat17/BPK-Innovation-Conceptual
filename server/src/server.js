import app from "./app.js";
import dotenv from "dotenv";

dotenv.config();

const PORT = process.env.PORT || 5001;

const server = app.listen(PORT, () => {
    console.log(`BPK Innovation Conceptual API running on port ${PORT}`);
});