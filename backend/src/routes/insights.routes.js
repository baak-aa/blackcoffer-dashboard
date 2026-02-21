import { Router } from "express";
import Insight from "../models/Insight.js";
import { nonEmpty, parseCSV } from "../utils/query.js";

const router = Router();

const FILTER_FIELDS = ["end_year", "topic", "sector", "region", "pestle", "source", "country"];

const numeric = (field) => ({
  $convert: {
    input: `$${field}`,
    to: "double",
    onError: null,
    onNull: null
  }
});

const yearValue = {
  $convert: {
    input: "$end_year",
    to: "int",
    onError: null,
    onNull: null
  }
};

const buildMatch = (query) => {
  const match = {};

  for (const field of FILTER_FIELDS) {
    const values = parseCSV(query[field]);
    if (values.length === 1) {
      if (field === "end_year") {
        const asNumber = Number(values[0]);
        if (!Number.isNaN(asNumber)) {
          match.$or = [{ end_year: values[0] }, { end_year: asNumber }];
        } else {
          match.end_year = values[0];
        }
      } else {
        match[field] = values[0];
      }
    } else if (values.length > 1) {
      match[field] = { $in: values };
    }
  }

  return match;
};

router.get("/insights", async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const skip = (page - 1) * limit;

    const match = buildMatch(req.query);

    const [total, data] = await Promise.all([
      Insight.countDocuments(match),
      Insight.find(match).sort({ _id: -1 }).skip(skip).limit(limit).lean()
    ]);

    res.json({
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      data
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to load insights", error: error.message });
  }
});

router.get("/filters", async (_req, res) => {
  try {
    const result = {};
    for (const field of FILTER_FIELDS) {
      const values = await Insight.distinct(field, { [field]: { $nin: [null, ""] } });
      result[field] = values.filter(nonEmpty).sort((a, b) => String(a).localeCompare(String(b)));
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: "Failed to load filters", error: error.message });
  }
});

router.get("/charts/intensity-topic", async (req, res) => {
  try {
    const match = buildMatch(req.query);

    const data = await Insight.aggregate([
      { $match: match },
      {
        $project: {
          topic: 1,
          intensityNum: numeric("intensity")
        }
      },
      { $match: { topic: { $nin: [null, ""] }, intensityNum: { $ne: null } } },
      {
        $group: {
          _id: "$topic",
          avgIntensity: { $avg: "$intensityNum" },
          count: { $sum: 1 }
        }
      },
      { $sort: { avgIntensity: -1 } },
      { $limit: Number(req.query.top) || 15 },
      {
        $project: {
          _id: 0,
          label: "$_id",
          value: { $round: ["$avgIntensity", 2] },
          count: 1
        }
      }
    ]);

    res.json(data);
  } catch (error) {
    res.status(500).json({ message: "Failed to load intensity chart", error: error.message });
  }
});

router.get("/charts/likelihood-region", async (req, res) => {
  try {
    const match = buildMatch(req.query);

    const data = await Insight.aggregate([
      { $match: match },
      {
        $project: {
          region: 1,
          likelihoodNum: numeric("likelihood")
        }
      },
      { $match: { region: { $nin: [null, ""] }, likelihoodNum: { $ne: null } } },
      {
        $group: {
          _id: "$region",
          avgLikelihood: { $avg: "$likelihoodNum" },
          count: { $sum: 1 }
        }
      },
      { $sort: { avgLikelihood: -1 } },
      { $limit: Number(req.query.top) || 15 },
      {
        $project: {
          _id: 0,
          label: "$_id",
          value: { $round: ["$avgLikelihood", 2] },
          count: 1
        }
      }
    ]);

    res.json(data);
  } catch (error) {
    res.status(500).json({ message: "Failed to load likelihood chart", error: error.message });
  }
});

router.get("/charts/relevance-country", async (req, res) => {
  try {
    const match = buildMatch(req.query);

    const data = await Insight.aggregate([
      { $match: match },
      {
        $project: {
          country: 1,
          relevanceNum: numeric("relevance")
        }
      },
      { $match: { country: { $nin: [null, ""] }, relevanceNum: { $ne: null } } },
      {
        $group: {
          _id: "$country",
          avgRelevance: { $avg: "$relevanceNum" },
          count: { $sum: 1 }
        }
      },
      { $sort: { avgRelevance: -1 } },
      { $limit: Number(req.query.top) || 15 },
      {
        $project: {
          _id: 0,
          label: "$_id",
          value: { $round: ["$avgRelevance", 2] },
          count: 1
        }
      }
    ]);

    res.json(data);
  } catch (error) {
    res.status(500).json({ message: "Failed to load relevance chart", error: error.message });
  }
});

router.get("/charts/year-trend", async (req, res) => {
  try {
    const match = buildMatch(req.query);

    const data = await Insight.aggregate([
      { $match: match },
      {
        $project: {
          year: yearValue,
          intensityNum: numeric("intensity")
        }
      },
      { $match: { year: { $ne: null }, intensityNum: { $ne: null } } },
      {
        $group: {
          _id: "$year",
          avgIntensity: { $avg: "$intensityNum" },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          year: "$_id",
          value: { $round: ["$avgIntensity", 2] },
          count: 1
        }
      }
    ]);

    res.json(data);
  } catch (error) {
    res.status(500).json({ message: "Failed to load year trend chart", error: error.message });
  }
});

router.get("/charts/sector-distribution", async (req, res) => {
  try {
    const match = buildMatch(req.query);

    const data = await Insight.aggregate([
      { $match: match },
      { $match: { sector: { $nin: [null, ""] } } },
      {
        $group: {
          _id: "$sector",
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: Number(req.query.top) || 10 },
      {
        $project: {
          _id: 0,
          label: "$_id",
          value: "$count"
        }
      }
    ]);

    res.json(data);
  } catch (error) {
    res.status(500).json({ message: "Failed to load sector distribution", error: error.message });
  }
});

router.get("/charts/pestle-distribution", async (req, res) => {
  try {
    const match = buildMatch(req.query);

    const data = await Insight.aggregate([
      { $match: match },
      { $match: { pestle: { $nin: [null, ""] } } },
      {
        $group: {
          _id: "$pestle",
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: Number(req.query.top) || 10 },
      {
        $project: {
          _id: 0,
          label: "$_id",
          value: "$count"
        }
      }
    ]);

    res.json(data);
  } catch (error) {
    res.status(500).json({ message: "Failed to load pestle distribution", error: error.message });
  }
});

router.get("/stats", async (req, res) => {
  try {
    const match = buildMatch(req.query);

    const [stats] = await Insight.aggregate([
      { $match: match },
      {
        $project: {
          intensityNum: numeric("intensity"),
          likelihoodNum: numeric("likelihood"),
          relevanceNum: numeric("relevance")
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          avgIntensity: { $avg: "$intensityNum" },
          avgLikelihood: { $avg: "$likelihoodNum" },
          avgRelevance: { $avg: "$relevanceNum" }
        }
      },
      {
        $project: {
          _id: 0,
          total: 1,
          avgIntensity: { $round: ["$avgIntensity", 2] },
          avgLikelihood: { $round: ["$avgLikelihood", 2] },
          avgRelevance: { $round: ["$avgRelevance", 2] }
        }
      }
    ]);

    res.json(stats || { total: 0, avgIntensity: 0, avgLikelihood: 0, avgRelevance: 0 });
  } catch (error) {
    res.status(500).json({ message: "Failed to load stats", error: error.message });
  }
});

export default router;
