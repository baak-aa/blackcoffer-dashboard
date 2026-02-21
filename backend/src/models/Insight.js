import mongoose from "mongoose";

const insightSchema = new mongoose.Schema({}, { strict: false, collection: "insights" });

const Insight = mongoose.model("Insight", insightSchema);

export default Insight;
