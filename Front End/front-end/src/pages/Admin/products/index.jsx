import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  TextField,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
  MenuItem,
  Tooltip,
  Switch,
  FormControlLabel,
  useTheme,
  FormControl,
  InputLabel,
  Select,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Search as SearchIcon,
} from "@mui/icons-material";

import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import Papa from "papaparse";
import { FileDownload as FileDownloadIcon, PictureAsPdf as PictureAsPdfIcon } from "@mui/icons-material";
import { getGridNumericOperators } from "@mui/x-data-grid";
import { Snackbar, Alert } from "@mui/material";




const API_URL = "http://localhost:8080/products";
const CATEGORY_API_URL = "http://localhost:8080/categories";

export default function ProductManagement() {
  const theme = useTheme();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selection, setSelection] = useState([]);

  const [editOpen, setEditOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmPayload, setConfirmPayload] = useState({});

  const [snackbar, setSnackbar] = useState({
  open: false,
  message: "",
  severity: "success", // "success" | "error" | "info" | "warning"
});


  const [formData, setFormData] = useState({
    id: null,
    asin: "",
    name: "",
    productLink: "",
    price: "",
	rank: "",
    rating: "",
    stockQuantity: "",
    active: true,
    categoryId: "",
  });

  const [errors, setErrors] = useState({});
  const [query, setQuery] = useState("");
  const [pageSize, setPageSize] = useState(7);

  const [categoryFilter, setCategoryFilter] = useState("");
  const [activeFilter, setActiveFilter] = useState("");

  const token = localStorage.getItem("token");

  // Fetch products
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch(API_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  // Fetch categories
  const fetchCategories = async () => {
    try {
      const res = await fetch(CATEGORY_API_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  // Filtered products
  const filtered = products
    .filter(
      (p) =>
        !query ||
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.asin.toLowerCase().includes(query.toLowerCase())
    )
    .filter((p) => !categoryFilter || p.category?.id === categoryFilter)
    .filter((p) =>
      !activeFilter
        ? true
        : activeFilter === "ACTIVE"
        ? p.active
        : !p.active
    );

  const openConfirm = (payload) => {
    setConfirmPayload(payload);
    setConfirmOpen(true);
  };

  const handleConfirm = async () => {
    setConfirmOpen(false);

    try {
      if (confirmPayload.type === "delete") {
        await fetch(`${API_URL}/${confirmPayload.id}`, {
          method: "DELETE",
          headers: {
      "Content-Type": "application/json",  
      Authorization: `Bearer ${token}`,
    },
        });
      }

      if (confirmPayload.type === "bulk-delete") {
        await fetch(`${API_URL}/batch`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(selection),
        });
        setSelection([]);
      }

      fetchProducts();
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenEdit = (product = null) => {
    if (product) {
      setFormData({
        id: product.id,
        asin: product.asin,
        name: product.name,
        productLink: product.productLink,
        price: product.price,
		rank: product.rank || "",
        rating: product.rating || "",
        stockQuantity: product.stockQuantity || "",
        active: product.active,
        categoryId: product.category?.id || "",
      });
    } else {
      setFormData({
        id: null,
        asin: "",
        name: "",
        productLink: "",
        price: "",
        rating: "",
        stockQuantity: "",
        active: true,
        categoryId: "",
      });
    }
    setErrors({});
    setEditOpen(true);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.asin) newErrors.asin = "ASIN is required";
    if (!formData.name) newErrors.name = "Name is required";
    if (!formData.productLink)
      newErrors.productLink = "Product link is required";
    if (!formData.price || isNaN(formData.price))
      newErrors.price = "Valid price required";
	 if (!formData.rank || isNaN(formData.rank))
	  newErrors.rank = "Valid rank required";
    if (!formData.categoryId) newErrors.categoryId = "Category is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    const payload = {
      asin: formData.asin,
      name: formData.name,
      productLink: formData.productLink,
      price: parseFloat(formData.price),
	  rank: formData.rank ? parseInt(formData.rank) : null,
      rating: formData.rating ? parseFloat(formData.rating) : null,
      stockQuantity: formData.stockQuantity
        ? parseInt(formData.stockQuantity)
        : 0,
      active: formData.active,
      category: { id: formData.categoryId },
    };

    try {
      const res = await fetch(
        formData.id ? `${API_URL}/${formData.id}` : API_URL,
        {
          method: formData.id ? "PUT" : "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setErrors({ general: data?.message || "Server error" });
      } else {
        setEditOpen(false);
        fetchProducts();
      }
    } catch (err) {
      console.error(err);
      setErrors({ general: "Network or server error" });
    }
  };



const InputNumberInterval = (props) => {
  const { item, applyValue } = props;

  const handleMinChange = (e) => {
    const val = e.target.value === "" ? null : Number(e.target.value);
    applyValue({ ...item, value: [val, item.value?.[1] ?? null] });
  };

  const handleMaxChange = (e) => {
    const val = e.target.value === "" ? null : Number(e.target.value);
    applyValue({ ...item, value: [item.value?.[0] ?? null, val] });
  };

  return (
    <Box sx={{ display: "flex", gap: 1, p: 1 }}>
      <TextField
        label="Min"
        variant="standard"
        type="number"
        value={item.value?.[0] ?? ""}
        onChange={handleMinChange}
      />
      <TextField
        label="Max"
        variant="standard"
        type="number"
        value={item.value?.[1] ?? ""}
        onChange={handleMaxChange}
      />
    </Box>
  );
};

const betweenPriceOperator = {
  label: "Between",
  value: "between",           
  getApplyFilterFn: (filterItem) => {
    const value = Array.isArray(filterItem.value) ? filterItem.value : [null, null];
    const [min, max] = value;

    if (min == null || max == null) return null;

    return (v) => {
      if (v == null) return false;
      return min <= v && v <= max;
    };
  },
  InputComponent: (props) => {
    const { item, applyValue } = props;
    const [min, max] = item.value ?? [null, null];

    return (
      <Box sx={{ display: "flex", gap: 1, p: 1 }}>
        <TextField
          label="Min"
          type="number"
          variant="standard"
          value={min ?? ""}
          onChange={(e) =>
            applyValue({ ...item, value: [Number(e.target.value) || null, max] })
          }
        />
        <TextField
          label="Max"
          type="number"
          variant="standard"
          value={max ?? ""}
          onChange={(e) =>
            applyValue({ ...item, value: [min, Number(e.target.value) || null] })
          }
        />
      </Box>
    );
  },
};




 




  const columns = [
    { field: "id", headerName: "ID", type: "number",filterOperators: [
    ...getGridNumericOperators(),   
    betweenPriceOperator,          
  ], width: 70 },
    { field: "asin", headerName: "ASIN", flex: 1 },
    { field: "name", headerName: "Name", flex: 2 },
    {
  field: "price",
  headerName: "Price",
  width: 100,
  type: "number",
  filterOperators: [
    ...getGridNumericOperators(),   
    betweenPriceOperator,          
  ],
},
{ 
  field: "rank", 
  headerName: "Rank", 
  type: "number",
  filterOperators: [
    ...getGridNumericOperators(),
    betweenPriceOperator, 
  ],
  width: 90,
},
    { field: "rating", headerName: "Rating", type: "number",filterOperators: [
    ...getGridNumericOperators(),   
    betweenPriceOperator,          
  ], width: 90 },
    { field: "stockQuantity", headerName: "Stock", type: "number", filterOperators: [
    ...getGridNumericOperators(),   
    betweenPriceOperator,          
  ], width: 90 },
    {
      field: "categoryName",
      headerName: "Category",
      flex: 1,
      renderCell: (params) => params.row.category?.name ?? "N/A",
    },
    {
      field: "active",
      headerName: "Active",
      width: 90,
      renderCell: (params) => (params.value ? "Yes" : "No"),
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 150,
      renderCell: (params) => (
        <Box sx={{ display: "flex", gap: 1 }}>
          <Tooltip title="Edit">
            <IconButton
              size="small"
              onClick={() => handleOpenEdit(params.row)}
              sx={{
                color: theme.palette.secondary.main,
                "&:hover": { color: theme.palette.primary.light },
              }}
            >
              <EditIcon />
            </IconButton>
          </Tooltip>

          <Tooltip title="Delete">
            <IconButton
              size="small"
              color="error"
              onClick={() =>
                openConfirm({ type: "delete", id: params.row.id })
              }
            >
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];




  // Export filtered products as CSV
const exportCSV = () => {
  if (!filtered || filtered.length === 0) return;

  const data = filtered.map(p => ({
    ID: p.id,
    ASIN: p.asin,
    Name: p.name,
    Price: p.price,
    Rank: p.rank ?? "",
    Rating: p.rating ?? "",
    Stock: p.stockQuantity,
    Category: p.category?.name ?? "N/A",
    Active: p.active ? "Yes" : "No"
  }));

  const csv = Papa.unparse(data, {
    quotes: true,    // Force quotes around all values
    skipEmptyLines: true
  });

  // UTF-8 BOM for Excel
  const BOM = "\uFEFF";
  const blob = new Blob([BOM + csv], { type: "text/csv;charset=utf-8;" });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "products.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
};


// Export filtered products as PDF
const exportPDF = () => {
  const doc = new jsPDF();
  const tableColumn = ["ID", "ASIN", "Name", "Price","Rank", "Rating", "Stock", "Category", "Active"];
  const tableRows = filtered.map(p => [
    p.id,
    p.asin,
    p.name,
    p.price,
	p.rank ?? "",
    p.rating ?? "",
    p.stockQuantity,
    p.category?.name ?? "N/A",
    p.active ? "Yes" : "No"
  ]);

  autoTable(doc,{
    head: [tableColumn],
    body: tableRows,
  });

  doc.save("products.pdf");
};

const handleImportCsv = async (file) => {
  if (!file) return;

  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await fetch("http://localhost:8080/products/import", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    const text = await res.text();

    if (!res.ok) {
      setSnackbar({ open: true, message: text || "Error importing CSV", severity: "error" });
    } else {
      // Check if some ASINs were skipped
      const skippedMatch = text.match(/Skipped duplicates\/invalid rows: (.+)/);
      if (skippedMatch) {
        const skippedList = skippedMatch[1].split(", ");
        setSnackbar({
          open: true,
          message: `CSV imported successfully! Skipped ASINs: ${skippedList.join(", ")}`,
          severity: "warning",
        });
      } else {
        setSnackbar({
          open: true,
          message: "CSV imported successfully!",
          severity: "success",
        });
      }

      fetchProducts(); // refresh product list
    }
  } catch (err) {
    console.error(err);
    setSnackbar({ open: true, message: "Network error while importing CSV", severity: "error" });
  }
};



  return (
    <Box sx={{ p: 3, bgcolor: theme.palette.background.default }}>
      <Typography variant="h5" sx={{ mb: 2, color: theme.palette.grey[100] }}>
        Product Management
      </Typography>

      {/* Top bar */}
      <Box sx={{ display: "flex", gap: 2, mb: 2, alignItems: "center" }}>
        <TextField
          size="small"
          placeholder="Search by ASIN or Name..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <SearchIcon sx={{ mr: 1, color: theme.palette.grey[300] }} />
            ),
          }}
          sx={{ input: { color: theme.palette.grey[100] } }}
        />

        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel sx={{ color: theme.palette.grey[300] }}>Category</InputLabel>
          <Select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            MenuProps={{ PaperProps: { style: { maxHeight: 200 } } }}
            sx={{ color: "white" }}
          >
            <MenuItem value="">All</MenuItem>
            {categories.map(c => (
              <MenuItem key={c.id} value={c.id}>
                {c.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel sx={{ color: theme.palette.grey[300] }}>Active</InputLabel>
          <Select
            value={activeFilter}
            onChange={(e) => setActiveFilter(e.target.value)}
            MenuProps={{ PaperProps: { style: { maxHeight: 200 } } }}
            sx={{ color: "white" }}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="ACTIVE">Yes</MenuItem>
            <MenuItem value="INACTIVE">No</MenuItem>
          </Select>
        </FormControl>

        <Box sx={{ flexGrow: 1 }} />

		<Button
  variant="outlined"
  startIcon={<FileDownloadIcon />}
  onClick={exportCSV}
  sx={{ color: theme.palette.grey[100], borderColor: theme.palette.grey[100] }}
>
  Export CSV
</Button>

<Button
  variant="contained"
  color="secondary"
  startIcon={<PictureAsPdfIcon />}
  onClick={exportPDF}
>
  Export PDF
</Button>

<Button
  variant="outlined"
  component="label"
  sx={{ color: theme.palette.grey[100], borderColor: theme.palette.grey[100] }}
>
  Import CSV
  <input
    type="file"
    accept=".txt"
    hidden
    onChange={(e) => {
      const file = e.target.files[0];
      handleImportCsv(file);
      e.target.value = null;
    }}
  />
</Button>




        <Button
          variant="contained"
          startIcon={<AddIcon />}
          sx={{ bgcolor: theme.palette.secondary.main }}
          onClick={() => handleOpenEdit()}
        >
          Add Product
        </Button>

        <Button
          variant="outlined"
          color="error"
          startIcon={<DeleteIcon />}
          onClick={() => openConfirm({ type: "bulk-delete" })}
          disabled={selection.length === 0}
        >
          Delete selected ({selection.length})
        </Button>
      </Box>

      {/* DataGrid */}
      <Box
        sx={{
          height: 540,
          width: "100%",
          bgcolor: theme.palette.primary.main,
          borderRadius: 1,
          p: 1,
        }}
      >
        <DataGrid
          rows={filtered}
          columns={columns}
          loading={loading}
          checkboxSelection
          getRowId={(row) => row.id}
          onSelectionModelChange={(newSelection) =>
            setSelection(newSelection.map(String))
          }
          selectionModel={selection}
          pageSize={pageSize}
          onPageSizeChange={(newSize) => setPageSize(newSize)}
          rowsPerPageOptions={[7, 14, 25]}
          pagination
          disableSelectionOnClick
          sx={{
            color: theme.palette.grey[100],
            border: "none",
            "& .MuiDataGrid-columnHeaders": {
              backgroundColor: theme.palette.primary.dark,
              color: theme.palette.secondary.main,
            },
            "& .MuiDataGrid-cell": {
              borderBottom: `1px solid ${theme.palette.primary.dark}`,
            },
            "& .MuiDataGrid-footerContainer": {
              backgroundColor: theme.palette.primary.dark,
              color: theme.palette.grey[100],
            },
          }}
        />
      </Box>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ color: theme.palette.grey[100], bgcolor: theme.palette.primary.main }}>
          {formData.id ? "Edit Product" : "Add Product"}
        </DialogTitle>
        <DialogContent sx={{ bgcolor: theme.palette.primary.main, color: theme.palette.grey[100], display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          <TextField
            label="ASIN"
            value={formData.asin}
            onChange={(e) => setFormData({ ...formData, asin: e.target.value })}
            sx={{ input: { color: "white" } }}
            error={!!errors.asin}
            helperText={errors.asin || ""}
          />
          <TextField
            label="Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            sx={{ input: { color: "white" } }}
            error={!!errors.name}
            helperText={errors.name || ""}
          />
          <TextField
            label="Product Link"
            value={formData.productLink}
            onChange={(e) => setFormData({ ...formData, productLink: e.target.value })}
            sx={{ input: { color: "white" } }}
            error={!!errors.productLink}
            helperText={errors.productLink || ""}
          />
          <TextField
            label="Price"
            type="number"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
            sx={{ input: { color: "white" } }}
            error={!!errors.price}
            helperText={errors.price || ""}
          />
		  <TextField
  label="Rank"
  type="number"
  value={formData.rank}
  onChange={(e) => setFormData({ ...formData, rank: e.target.value })}
  sx={{ input: { color: "white" } }}
  error={!!errors.rank}
helperText={errors.rank || ""}
/>

          <TextField
            label="Rating"
            type="number"
            value={formData.rating}
            onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
            sx={{ input: { color: "white" } }}
          />
          <TextField
            label="Stock Quantity"
            type="number"
            value={formData.stockQuantity}
            onChange={(e) => setFormData({ ...formData, stockQuantity: e.target.value })}
            sx={{ input: { color: "white" } }}
          />
          <FormControl sx={{ color: "white" }} error={!!errors.categoryId}>
            <InputLabel sx={{ color: theme.palette.grey[300] }}>Category</InputLabel>
            <Select
              value={formData.categoryId}
              onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
              sx={{ color: "white" }}
            >
              {categories.map((c) => (
                <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
              ))}
            </Select>
            {errors.categoryId && <Typography sx={{ color: "red", fontSize: 12 }}>{errors.categoryId}</Typography>}
          </FormControl>
          <FormControlLabel
            control={<Switch checked={formData.active} onChange={(e) => setFormData({ ...formData, active: e.target.checked })} />}
            label="Active"
          />
          {errors.general && <Typography sx={{ color: "red", mt: 1, textAlign: "center" }}>{errors.general}</Typography>}
        </DialogContent>
        <DialogActions sx={{ bgcolor: theme.palette.primary.main, px: 3, pb: 2 }}>
          <Button onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button variant="contained" sx={{ bgcolor: theme.palette.secondary.main }} onClick={handleSave}>Save</Button>
        </DialogActions>
      </Dialog>

      {/* Confirm Dialog */}
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Confirm</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to{" "}
            {confirmPayload.type === "bulk-delete"
              ? `delete ${selection.length} products`
              : "delete this product"}?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={handleConfirm}>Yes, continue</Button>
        </DialogActions>
      </Dialog>

	  <Snackbar
  open={snackbar.open}
  autoHideDuration={4000}
  onClose={() => setSnackbar({ ...snackbar, open: false })}
  anchorOrigin={{ vertical: "top", horizontal: "right" }}
>
  <Alert
    onClose={() => setSnackbar({ ...snackbar, open: false })}
    severity={snackbar.severity}
    variant="filled"
    sx={{ width: "100%" }}
  >
    {snackbar.message}
  </Alert>
</Snackbar>

    </Box>
  );
}
