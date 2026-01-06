import React, { useState } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  useTheme,
  Alert,
  CircularProgress,
} from "@mui/material";
import { colorTokens } from "../../../theme";
import axios from "axios";

export default function AIIndex() {
  const theme = useTheme();
  const colors = colorTokens(theme.palette.mode);

  // Semantic Search state
  const [semanticQuery, setSemanticQuery] = useState("");
  const [semanticResults, setSemanticResults] = useState([]);
  const [semanticError, setSemanticError] = useState("");
  const [semanticLoading, setSemanticLoading] = useState(false);

  // Best-seller prediction state
  const [productInput, setProductInput] = useState({
    asin: "",
    category: "",
    sellers_count: 0,
    rank: 0,
    rating: 0,
    reviews_count: 0,
    price: 0,
  });
  const [predictionResult, setPredictionResult] = useState(null);
  const [predictionError, setPredictionError] = useState("");
  const [predictionLoading, setPredictionLoading] = useState(false);

  const handleSemanticSearch = async () => {
    setSemanticError("");
    setSemanticLoading(true);
    try {
      const res = await axios.post("http://127.0.0.1:8000/semantic_search_st", {
        query: semanticQuery,
        top_k: 100,
      });
      setSemanticResults(res.data.results || []);
    } catch (err) {
      console.error(err);
      setSemanticError(err.response?.data?.detail || "Server or network error");
      setSemanticResults([]);
    }
    setSemanticLoading(false);
  };

  const handlePredict = async () => {
    setPredictionError("");
    setPredictionLoading(true);
    try {
      // Convert numeric fields to Number
      const payload = {
        ...productInput,
        sellers_count: Number(productInput.sellers_count),
        rank: Number(productInput.rank),
        rating: Number(productInput.rating),
        reviews_count: Number(productInput.reviews_count),
        price: Number(productInput.price),
      };

      const res = await axios.post(
        "http://127.0.0.1:8000/predict_best_seller",
        payload
      );
      setPredictionResult(res.data);
    } catch (err) {
      console.error(err);
      setPredictionError(err.response?.data?.detail || "Server or network error");
      setPredictionResult(null);
    }
    setPredictionLoading(false);
  };

  return (
    <Box
      sx={{
        p: 3,
        bgcolor: colors.primary[900],
        minHeight: "100vh",
        maxHeight: "100vh",
        overflowY: "auto",
      }}
    >
      <Typography variant="h4" sx={{ color: colors.grey[100], mb: 3 }}>
        AI Tools
      </Typography>

      {/* Semantic Search */}
      <Paper sx={{ p: 3, mb: 4, bgcolor: colors.primary[800] }} elevation={3}>
        <Typography variant="h6" sx={{ color: colors.greenAccent[500], mb: 2 }}>
          Semantic Search
        </Typography>

        <Box display="flex" gap={2} mb={2}>
          <TextField
            fullWidth
            size="small"
            placeholder="Enter query..."
            value={semanticQuery}
            onChange={(e) => setSemanticQuery(e.target.value)}
            sx={{ input: { color: colors.grey[100] } }}
          />
          <Button
            variant="contained"
            sx={{ bgcolor: colors.greenAccent[500] }}
            onClick={handleSemanticSearch}
            disabled={semanticLoading}
          >
            {semanticLoading ? <CircularProgress size={24} color="inherit" /> : "Search"}
          </Button>
        </Box>

        {semanticError && <Alert severity="error">{semanticError}</Alert>}

        <Box sx={{ maxHeight: 300, overflowY: "auto", mt: 1 }}>
          {semanticResults.map((item, idx) => (
            <Paper
              key={idx}
              sx={{ p: 2, mt: 1, bgcolor: colors.primary[700], color: colors.grey[100] }}
            >
              <Typography>
                {item.category} - ${item.price} - Score: {item.score.toFixed(3)}
              </Typography>
              <Typography>
                <a
                  href={item.product_link}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: colors.greenAccent[500] }}
                >
                  {item.product_link}
                </a>
              </Typography>
            </Paper>
          ))}
        </Box>
      </Paper>

      {/* Best-Seller Prediction */}
      <Paper sx={{ p: 3, bgcolor: colors.primary[800], mb: 4 }} elevation={3}>
        <Typography variant="h6" sx={{ color: colors.greenAccent[500], mb: 2 }}>
          Best-Seller Prediction
        </Typography>

        <Box display="flex" flexWrap="wrap" gap={2} mb={2}>
          <TextField
            size="small"
            label="ASIN"
            value={productInput.asin}
            onChange={(e) => setProductInput({ ...productInput, asin: e.target.value })}
            sx={{ input: { color: colors.grey[100] } }}
          />

          {/* Category as text input */}
          <TextField
            size="small"
            label="Category"
            value={productInput.category}
            onChange={(e) => setProductInput({ ...productInput, category: e.target.value })}
            sx={{ input: { color: colors.grey[100] } }}
          />

          {/* Numeric fields */}
          {["sellers_count", "rank", "rating", "reviews_count", "price"].map((key) => (
            <TextField
              key={key}
              size="small"
              label={key.replace("_", " ")}
              type="number"
              value={productInput[key]}
              onChange={(e) =>
                setProductInput({ ...productInput, [key]: e.target.value })
              }
              sx={{ input: { color: colors.grey[100] } }}
            />
          ))}
        </Box>

        <Button
          variant="contained"
          sx={{ bgcolor: colors.greenAccent[500] }}
          onClick={handlePredict}
          disabled={predictionLoading}
        >
          {predictionLoading ? <CircularProgress size={24} color="inherit" /> : "Predict"}
        </Button>

        {predictionError && <Alert severity="error" sx={{ mt: 1 }}>{predictionError}</Alert>}

        {predictionResult && (
          <Box mt={2} sx={{ color: colors.grey[100] }}>
            <Typography>ASIN: {predictionResult.asin}</Typography>
            <Typography>Best-Seller: {predictionResult.is_best_seller ? "Yes" : "No"}</Typography>
            <Typography>Probability: {(predictionResult.probability * 100).toFixed(2)}%</Typography>
          </Box>
        )}
      </Paper>
    </Box>
  );
}
