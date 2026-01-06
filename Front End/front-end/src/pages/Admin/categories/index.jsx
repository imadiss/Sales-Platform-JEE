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
  useTheme,
  Tooltip,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import Papa from "papaparse";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";

const API_URL = "http://localhost:8080/categories";

export default function CategoryManagement() {
  const theme = useTheme();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selection, setSelection] = useState([]);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmPayload, setConfirmPayload] = useState({});

  const [editOpen, setEditOpen] = useState(false);
  const [formData, setFormData] = useState({
    id: null,
    name: "",
    description: "",
  });

  const [errors, setErrors] = useState({});
  const [query, setQuery] = useState("");
  const [pageSize, setPageSize] = useState(7);

  // Fetch categories
  const fetchCategories = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(API_URL, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const data = await res.json();
      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed fetching categories", err);
      setCategories([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const filtered = categories.filter((c) =>
    !query || c.name.toLowerCase().includes(query.toLowerCase())
  );

  const openConfirm = (payload) => {
    setConfirmPayload(payload);
    setConfirmOpen(true);
  };

  const handleConfirm = async () => {
    const { type, id } = confirmPayload;
    setConfirmOpen(false);
    const token = localStorage.getItem("token");

    try {
      if (type === "delete") {
        await fetch(`${API_URL}/${id}`, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
      }

      if (type === "bulk-delete") {
        await fetch(`${API_URL}/batch`, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(selection),
        });
        setSelection([]);
      }

      fetchCategories();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteSelected = () => {
    openConfirm({ type: "bulk-delete" });
  };

  const handleOpenEdit = (category = null) => {
    if (category) {
      setFormData({
        id: category.id,
        name: category.name,
        description: category.description || "",
      });
    } else {
      setFormData({ id: null, name: "", description: "" });
    }
    setErrors({});
    setEditOpen(true);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name || formData.name.trim().length < 2) {
      newErrors.name = "Category name must be at least 2 characters";
    } else if (formData.name.trim().length > 100) {
      newErrors.name = "Category name cannot exceed 100 characters";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    const payload = {
      name: formData.name,
      description: formData.description,
    };

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        formData.id ? `${API_URL}/${formData.id}` : API_URL,
        {
          method: formData.id ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setErrors({ general: data?.message || "Server error" });
      } else {
        setEditOpen(false);
        fetchCategories();
      }
    } catch (err) {
      console.error(err);
      setErrors({ general: "Network or server error" });
    }
  };

  const columns = [
    { field: "id", headerName: "ID", type: "number", width: 90 },
    { field: "name", headerName: "Name", flex: 1, minWidth: 150 },
    { field: "description", headerName: "Description", flex: 1, minWidth: 200 },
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
              onClick={() => openConfirm({ type: "delete", id: params.row.id })}
            >
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];




const exportCSV = () => {
  if (!filtered || filtered.length === 0) return;

  const data = filtered.map(c => ({
    ID: c.id,
    Name: c.name,
    Description: c.description
  }));

  const csv = Papa.unparse(data, {
    quotes: true,
    skipEmptyLines: true
  });

  // UTF-8 BOM for Excel
  const BOM = "\uFEFF";
  const blob = new Blob([BOM + csv], {
    type: "text/csv;charset=utf-8;"
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "categories.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
};




const exportPDF = () => {
  const doc = new jsPDF();
  const tableColumn = ["ID", "Name", "Description"];
  const tableRows = filtered.map(c => [c.id, c.name, c.description]);

  autoTable(doc,{
    head: [tableColumn],
    body: tableRows,
  });

  doc.save("categories.pdf");
};



  return (
    <Box sx={{ p: 3, bgcolor: theme.palette.background.default }}>
      <Typography variant="h5" sx={{ mb: 2, color: theme.palette.grey[100] }}>
        Category Management
      </Typography>

      <Box sx={{ display: "flex", gap: 2, mb: 2, alignItems: "center" }}>
        <TextField
          size="small"
          placeholder="Search category..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <SearchIcon sx={{ mr: 1, color: theme.palette.grey[300] }} />
            ),
          }}
          sx={{ input: { color: theme.palette.grey[100] } }}
        />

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
          variant="contained"
          startIcon={<AddIcon />}
          sx={{ bgcolor: theme.palette.secondary.main }}
          onClick={() => handleOpenEdit()}
        >
          Add Category
        </Button>

        <Button
          variant="outlined"
          color="error"
          startIcon={<DeleteIcon />}
          onClick={handleDeleteSelected}
          disabled={selection.length === 0}
        >
          Delete selected ({selection.length})
        </Button>
      </Box>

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
            setSelection(newSelection)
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

      {/* Edit/Add Dialog */}
      <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ color: theme.palette.grey[100], bgcolor: theme.palette.primary.main }}>
          {formData.id ? "Edit Category" : "Add Category"}
        </DialogTitle>
        <DialogContent
          sx={{
            bgcolor: theme.palette.primary.main,
            color: theme.palette.grey[100],
            display: "flex",
            flexDirection: "column",
            gap: 2,
            mt: 1,
          }}
        >
          <TextField
            label="Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            sx={{ input: { color: "white" } }}
            error={!!errors.name}
            helperText={errors.name || ""}
          />
          <TextField
            label="Description"
            multiline
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            sx={{ input: { color: "white" } }}
          />
          {errors.general && (
            <Typography sx={{ color: "red", mt: 1, textAlign: "center" }}>
              {errors.general}
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ bgcolor: theme.palette.primary.main, px: 3, pb: 2 }}>
          <Button onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            sx={{ bgcolor: theme.palette.secondary.main }}
            onClick={handleSave}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Confirmation Dialog */}
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle sx={{ color: "white", bgcolor: theme.palette.primary.main }}>
          Confirm
        </DialogTitle>
        <DialogContent sx={{ bgcolor: theme.palette.primary.main }}>
          <Typography sx={{ color: "white" }}>
            Are you sure you want to{" "}
            {confirmPayload.type === "bulk-delete"
              ? `delete ${selection.length} categories`
              : "delete this category"}
            ?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ bgcolor: theme.palette.primary.main }}>
          <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={handleConfirm}>
            Yes, continue
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
