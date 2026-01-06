import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  TextField,
  Dialog,
  DialogContent,
  DialogTitle,
  Typography,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  useTheme,
  Chip,
  DialogActions,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { Add as AddIcon, Search as SearchIcon, Visibility as VisibilityIcon, Delete as DeleteIcon } from "@mui/icons-material";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import Papa from "papaparse";

import { getGridNumericOperators } from "@mui/x-data-grid";


const API_BASE = "http://localhost:8080";
const SALES_API = `${API_BASE}/sales`;
const SALE_ITEMS_API = `${API_BASE}/sale-items`;
const PRODUCTS_API = `${API_BASE}/products`;

function parseJwtPayload(token) {
  try {
    const payload = token.split(".")[1];
    return JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
  } catch {
    return {};
  }
}

export default function SalesManagement() {
  const theme = useTheme();

  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedSale, setSelectedSale] = useState(null);
  const [items, setItems] = useState([]);
  const [itemForm, setItemForm] = useState({ productId: "", quantity: 1, unitPrice: 0 });
  const [editItemForm, setEditItemForm] = useState({ id: "", quantity: 1, unitPrice: 0 });

  const [openCreateSale, setOpenCreateSale] = useState(false);
  const [openItemsDialog, setOpenItemsDialog] = useState(false);
  const [openEditItem, setOpenEditItem] = useState(false);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [pageSize, setPageSize] = useState(7);

  const [selectedSalesIds, setSelectedSalesIds] = useState([]);

  const [errorMessage, setErrorMessage] = useState("");



  // Confirmation dialog state
  const [confirmDialog, setConfirmDialog] = useState({ open: false, action: null, title: "", message: "" });

  const token = localStorage.getItem("token") || "";
  const jwt = parseJwtPayload(token);
  const currentUserRef = jwt.id ? { id: jwt.id } : jwt.sub ? { id: Number(jwt.sub) || jwt.sub } : null;

  const authHeaders = (extra = {}) => ({
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    ...extra,
  });

  useEffect(() => {
    fetchSales();
    fetchProducts();
  }, []);

  const fetchSales = async () => {
    try {
      const res = await fetch(SALES_API, { headers: authHeaders() });
      const data = await res.json();
      setSales(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch(PRODUCTS_API, { headers: authHeaders() });
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchItemsForSale = async (sale) => {
    if (!sale) return;
    try {
      const res = await fetch(`${SALE_ITEMS_API}/sale?saleId=${sale.id}`, { headers: authHeaders() });
      const data = await res.json();
      const itemsList = Array.isArray(data) ? data : [];
      setItems(itemsList);
      setSelectedSale({ ...sale, items: itemsList });
    } catch (err) {
      console.error(err);
      setItems([]);
    }
  };

  const handleCreateSale = async () => {
    if (!currentUserRef?.id) return setErrorMessage("User not found.");

    const payload = { createdBy: { id: currentUserRef.id } };

    try {
      const res = await fetch(SALES_API, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create sale");

      const created = await res.json();

      // fetch the full sale with populated fields
      const fullRes = await fetch(`${SALES_API}/${created.id}`, { headers: authHeaders() });
      const fullSale = await fullRes.json();

      setSales((prev) => [...prev, fullSale]);
      setSelectedSale(fullSale);
      setOpenCreateSale(false);
      setOpenItemsDialog(true);
      setItems([]);
    } catch (err) {
      console.error(err);
	  setErrorMessage("Failed to create sale.");

    }
  };

  const handleAddItem = async () => {
  const productId = Number(itemForm.productId);
  const quantity = Number(itemForm.quantity);
  const unitPrice = Number(itemForm.unitPrice);

  if (!productId || quantity <= 0 || unitPrice < 0 || isNaN(productId) || isNaN(quantity) || isNaN(unitPrice)) {
    return setErrorMessage("Please fill all fields with valid values.");

  }

  const payload = {
    sale: { id: selectedSale.id },
    product: { id: productId },
    quantity,
    unitPrice,
  };

  try {
    const res = await fetch(SALE_ITEMS_API, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (!data.id) throw new Error("Item creation failed, no id returned");

    const productObj = products.find(p => p.id === productId);
    const newItem = { ...data, product: productObj };

    setItems(prev => [...prev, newItem]);
    setSelectedSale(prev => ({
      ...prev,
      totalAmount: (prev.totalAmount || 0) + (newItem.lineTotal || 0),
      items: [...(prev.items || []), newItem],
    }));

	


    setItemForm({ productId: "", quantity: 1, unitPrice: 0 });
  } catch (err) {
    console.error(err);
    setErrorMessage("Failed to add item.");

  }
};



const exportCSV = () => {
  if (!filteredSales || filteredSales.length === 0) return;

  const data = filteredSales.map(sale => ({
    ID: sale.id,
    "Sale Date": sale.saleDate,
    Amount: sale.totalAmount,
    Status: sale.status,
    "Created By": sale.createdBy?.fullName || ""
  }));

  const csv = Papa.unparse(data, {
    quotes: true,    // Force quotes around all values
    skipEmptyLines: true
  });

  // Add UTF-8 BOM for Excel to display accents correctly
  const BOM = "\uFEFF";
  const blob = new Blob([BOM + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "sales.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  URL.revokeObjectURL(url);
};

const exportPDF = () => {
  const doc = new jsPDF();

  doc.text("Sales Records", 14, 15);

  const tableColumn = ["ID", "Sale Date", "Amount", "Status", "Created By"];
  const tableRows = [];

  filteredSales.forEach((sale) => {
    tableRows.push([
      sale.id,
    sale.saleDate,
    sale.totalAmount,
    sale.status,
    sale.createdBy?.fullName || ""
    ]);
  });

  autoTable(doc,{
    head: [tableColumn],
    body: tableRows,
    startY: 25,
  });

  doc.save("sales.pdf");
};


  const handleOpenEditItem = (item) => {
    setEditItemForm({
      id: item.id,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      productId: item.product?.id,
    });
    setOpenEditItem(true);
  };

  const handleUpdateItem = async () => {
    if (!editItemForm.productId || !editItemForm.quantity || !editItemForm.unitPrice) {
      return setErrorMessage("Please fill all fields.");

    }

    const payload = {
      sale: { id: selectedSale.id },
      product: { id: Number(editItemForm.productId) },
      quantity: Number(editItemForm.quantity),
      unitPrice: Number(editItemForm.unitPrice),
    };

    try {
      const res = await fetch(`${SALE_ITEMS_API}/${editItemForm.id}`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to update sale item");

      const updated = await res.json();
      const productObj = products.find(p => p.id === Number(editItemForm.productId));
      const updatedItem = { ...updated, product: productObj };

      const updatedItems = selectedSale.items.map(it => it.id === updatedItem.id ? updatedItem : it);

      setItems(updatedItems);
      setSelectedSale(prev => ({
        ...prev,
        items: updatedItems,
        totalAmount: updatedItems.reduce((sum, it) => sum + (it.lineTotal || 0), 0),
      }));

	  

      setOpenEditItem(false);
    } catch (err) {
      console.error(err);
	  setErrorMessage("Failed to update item.");

    }
  };

  const handleDeleteItem = async (itemId) => {
    try {
      const res = await fetch(`${SALE_ITEMS_API}/${itemId}`, { method: "DELETE", headers: authHeaders() });
      if (!res.ok) throw new Error("Failed to delete item");
      const remainingItems = selectedSale.items.filter(it => it.id !== itemId);
      setItems(remainingItems);
      setSelectedSale(prev => ({
        ...prev,
        items: remainingItems,
        totalAmount: remainingItems.reduce((sum, it) => sum + (it.lineTotal || 0), 0),
      }));
    } catch (err) {
      console.error(err);
	  setErrorMessage("Failed to delete item.");

    }
  };

  const handleDeleteSale = async (saleId) => {
    try {
      const res = await fetch(`${SALES_API}/${saleId}`, { method: "DELETE", headers: authHeaders() });
      if (!res.ok) throw new Error("Failed to delete sale");
      setSales(prev => prev.filter(s => s.id !== saleId));
      if (selectedSale?.id === saleId) {
        setSelectedSale(null);
        setItems([]);
        setOpenItemsDialog(false);
      }
    } catch (err) {
      console.error(err);
	  setErrorMessage("Failed to delete sale.");

    }
  };

  const filteredSales = sales.filter((s) => {
    const q = query.toLowerCase();
    const matchesQuery =
      !query ||
      String(s.id).includes(q) ||
      (s.createdBy?.fullName && s.createdBy.fullName.toLowerCase().includes(q));

    const matchesStatus = !statusFilter || s.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  // Confirmation dialog helpers
  const openConfirm = (action, title, message) => {
    setConfirmDialog({ open: true, action, title, message });
  };

  const handleConfirm = async () => {
    if (!confirmDialog.action) return;
    await confirmDialog.action();
    setConfirmDialog({ open: false, action: null, title: "", message: "" });
  };

  const closeConfirm = () => setConfirmDialog({ open: false, action: null, title: "", message: "" });

  {errorMessage && (
  <Box sx={{ bgcolor: "#f44336", color: "#fff", p: 1, mb: 2, borderRadius: 1 }}>
    <Typography>{errorMessage}</Typography>
    <Button size="small" onClick={() => setErrorMessage("")} sx={{ color: "#fff", ml: 2 }}>
      Dismiss
    </Button>
  </Box>
)}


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


  return (
    <Box sx={{ p: 3, bgcolor: theme.palette.background.default }}>
		<Typography variant="h5" sx={{ mb: 2, color: theme.palette.grey[100] }}>
				Sale Management
		</Typography>
		{errorMessage && (
  <Box
    sx={{
      position: "fixed",
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
      zIndex: 9999,
      bgcolor: "#f44336",
      color: "#fff",
      p: 3,
      borderRadius: 3,
      boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
      minWidth: 300,
      maxWidth: "80%",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      animation: "fadeIn 0.3s ease-out",
      textAlign: "center",
      gap: 2,
    }}
  >
    <Typography sx={{ fontWeight: 500 }}>{errorMessage}</Typography>
    <Button
      variant="contained"
      sx={{ mt: 1, bgcolor: "#d32f2f", "&:hover": { bgcolor: "#b71c1c" } }}
      onClick={() => setErrorMessage("")}
    >
      Dismiss
    </Button>

    <style>
      {`
        @keyframes fadeIn {
          0% { opacity: 0; transform: translate(-50%, -60%); }
          100% { opacity: 1; transform: translate(-50%, -50%); }
        }
      `}
    </style>
  </Box>
)}

      {/* Filters & Add */}
      <Box sx={{ display: "flex", gap: 2, mb: 2, alignItems: "center" }}>
        <TextField
          size="small"
          placeholder="Search by any Id or User..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          InputProps={{ startAdornment: <SearchIcon sx={{ mr: 1, color: theme.palette.grey[300] }} /> }}
          sx={{ input: { color: theme.palette.grey[100] } }}
        />

        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel sx={{ color: theme.palette.grey[300] }}>Status</InputLabel>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            sx={{ color: "white" }}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="CREATED">Created</MenuItem>
            <MenuItem value="COMPLETED">Completed</MenuItem>
            <MenuItem value="CANCELLED">Cancelled</MenuItem>
          </Select>
        </FormControl>

        <Box sx={{ flexGrow: 1 }} />

		<Button
  variant="outlined"
  startIcon={<FileDownloadIcon />}
  onClick={exportCSV}
  sx={{
    color: theme.palette.primary.contrastText,
    borderColor: theme.palette.primary.contrastText,
    "&:hover": {
      borderColor: theme.palette.primary.contrastText,
      backgroundColor: "rgba(255,255,255,0.1)",
    },
  }}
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
          onClick={() => setOpenCreateSale(true)}
        >
          Add Sale
        </Button>


		<Button
  variant="outlined"
  color="error"
  startIcon={<DeleteIcon />}
  disabled={selectedSalesIds.length === 0}
  onClick={() =>
    openConfirm(
      async () => {
        try {
          const res = await fetch(`${SALES_API}/batch`, {
            method: "DELETE",
            headers: authHeaders(),
            body: JSON.stringify(selectedSalesIds),
          });

          if (!res.ok) throw new Error("Failed to delete selected sales");

          setSales(prev => prev.filter(s => !selectedSalesIds.includes(s.id)));

          if (selectedSale && selectedSalesIds.includes(selectedSale.id)) {
            setSelectedSale(null);
            setItems([]);
            setOpenItemsDialog(false);
          }

          setSelectedSalesIds([]);
        } catch (err) {
          console.error(err);
		  setErrorMessage("Failed to delete selected sales.");

        }
      },
      "Confirm Bulk Delete",
      `Are you sure you want to delete ${selectedSalesIds.length} selected sale(s)?`
    )
  }
>
  Delete Selected ({selectedSalesIds.length})
</Button>

      </Box>

      {/* Sales Grid */}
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
        rows={filteredSales}
        getRowId={(row) => row.id}
		checkboxSelection
  		onSelectionModelChange={(ids) => setSelectedSalesIds(ids)}
  		selectionModel={selectedSalesIds}
        columns={[
          { field: "id", headerName: "ID", type: "number",  width: 80 },
          {
            field: "saleDate",
            headerName: "Sale Date",
            width: 200,
            renderCell: (params) => {
              const date = params?.row?.saleDate;
              return date ? new Date(date).toLocaleString() : "—";
            },
          },
          {
  field: "totalAmount",
  headerName: "Total Amount",
  width: 120,
  type: "number",
  filterOperators: [
	  ...getGridNumericOperators(),   
	  betweenPriceOperator,          
	],
},
          {
            field: "status",
            headerName: "Status",
            width: 130,
            renderCell: (params) => {
              let bgColor;
              switch (params?.value) {
                case "CREATED": bgColor = "#FFA500"; break;
                case "COMPLETED": bgColor = "#4CAF50"; break;
                case "CANCELLED": bgColor = "#F44336"; break;
                default: bgColor = "#9E9E9E";
              }
              return <Chip label={params?.value || "—"} size="small" sx={{ backgroundColor: bgColor, color: "#fff" }} />;
            },
          },
          {
            field: "createdBy",
            headerName: "Created By",
            width: 180,
            renderCell: (params) => params?.row?.createdBy?.fullName || "—",
          },
          {
  field: "actions",
  headerName: "Actions",
  width: 220,
  renderCell: (params) => (
    <Box sx={{ display: "flex", gap: 1 }}>
      <Button
        variant="outlined"
        startIcon={<VisibilityIcon />}
        sx={{ color: theme.palette.primary.main, borderColor: theme.palette.primary.main, "&:hover": { bgcolor: theme.palette.primary.light } }}
        onClick={() => { fetchItemsForSale(params.row); setOpenItemsDialog(true); }}
      >
        See Items
      </Button>
      <Button
        variant="outlined"
        color="error"
        startIcon={<DeleteIcon />}
        sx={{ "&:hover": { bgcolor: "#F44336", color: "#fff" } }}
        onClick={() => openConfirm(
          async () => {
            try {
              const res = await fetch(`${SALES_API}/${params.row.id}`, { method: "DELETE", headers: authHeaders() });
              if (!res.ok) throw new Error("Failed to delete sale");
              setSales(prev => prev.filter(s => s.id !== params.row.id));
              if (selectedSale?.id === params.row.id) {
                setSelectedSale(null);
                setItems([]);
                setOpenItemsDialog(false);
              }
            } catch (err) {
              console.error(err);
			  setErrorMessage("Failed to delete sale.");

            }
          },
          "Confirm Delete Sale",
          "Are you sure you want to delete this sale?"
        )}
      >
        Delete
      </Button>
    </Box>
  ),
}

        ]}
        pageSize={pageSize}
        onPageSizeChange={(n) => setPageSize(n)}
        rowsPerPageOptions={[7, 14, 25]}
        sx={{
          color: theme.palette.grey[100],
          border: "none",
          "& .MuiDataGrid-columnHeaders": { backgroundColor: theme.palette.primary.dark, color: theme.palette.secondary.main },
          "& .MuiDataGrid-cell": { borderBottom: `1px solid ${theme.palette.primary.dark}` },
          "& .MuiDataGrid-footerContainer": { backgroundColor: theme.palette.primary.dark, color: theme.palette.grey[100] },
        }}
      />
	  </Box>

      {/* Create Sale Dialog */}
      <Dialog open={openCreateSale} onClose={() => setOpenCreateSale(false)} fullWidth maxWidth="sm">
        <DialogTitle>Create Sale</DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Typography>Are you sure you want to create a new sale?</Typography>
          <Button variant="contained" onClick={handleCreateSale}>
            Create & Add Items
          </Button>
        </DialogContent>
      </Dialog>

      {/* Items Dialog */}
      <Dialog
  open={openItemsDialog}
  onClose={() => {
    setOpenItemsDialog(false);
    fetchSales(); 
  }}
  fullWidth
  maxWidth="md"
>

        <DialogTitle>
          Items for Sale #{selectedSale?.id} — Total: {selectedSale?.totalAmount || 0}
        </DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Box sx={{ display: "flex", gap: 2 }}>
            <FormControl>
              <InputLabel>Product</InputLabel>
              <Select
                value={itemForm.productId}
                onChange={(e) => {
                  const p = products.find((p) => p.id === e.target.value);
                  setItemForm({ ...itemForm, productId: e.target.value, unitPrice: p?.price || 0 });
                }}
              >
                {products.map((p) => (
                  <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField label="Quantity" type="number" value={itemForm.quantity} onChange={(e) => setItemForm({ ...itemForm, quantity: e.target.value })} />
            <TextField label="Unit Price" type="number" value={itemForm.unitPrice} disabled  />
            <Button variant="contained" disabled={selectedSale?.status==="CANCELLED"|| selectedSale?.status === "COMPLETED"} onClick={handleAddItem}>Add Item</Button>
          </Box>

          {items.map((it) => (
            <Box key={it.id} sx={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid gray", p: 1 }}>
              <Typography>{it.product?.name} • qty: {it.quantity} • unit: {it.unitPrice} • total: {it.lineTotal}</Typography>
              <Box sx={{ display: "flex", gap: 1 }}>
                <Button variant="outlined" 
  disabled={selectedSale?.status==="CANCELLED"|| selectedSale?.status === "COMPLETED"} onClick={() => handleOpenEditItem(it)} sx={{ color: theme.palette.primary.main, borderColor: theme.palette.primary.main }}>Edit</Button>
                <Button
  variant="outlined"
  color="error"
  disabled={selectedSale?.status==="CANCELLED"|| selectedSale?.status === "COMPLETED"}
  onClick={() =>
    openConfirm(
      () => handleDeleteItem(it.id),
      "Confirm Delete Item",
      "Are you sure you want to delete this item?"
    )
  }
  sx={{ "&:hover": { bgcolor: "#F44336", color: "#fff" } }}
>
  Delete
</Button>

              </Box>
            </Box>
          ))}

          {/* Bottom Buttons */}
          <Box sx={{ display: "flex", gap: 2, justifyContent: "flex-end", mt: 2 }}>
            <Button variant="outlined" onClick={() => {setOpenItemsDialog(false); fetchSales();}}>Close</Button>

            <Button
              variant="outlined"
              color="error"
			  disabled={selectedSale?.status === "CANCELLED" || selectedSale?.status === "COMPLETED"}
              onClick={() =>
                openConfirm(
                  async () => {
                    try {
                      const res = await fetch(`${SALES_API}/${selectedSale.id}/status?status=CANCELLED`, { method: "PUT", headers: authHeaders() });
                      if (!res.ok) throw new Error("Failed to cancel sale");
                      setSales(prev => prev.map(s => s.id === selectedSale.id ? { ...s, status: "CANCELLED" } : s));
                      setSelectedSale(prev => ({ ...prev, status: "CANCELLED" }));
                      setOpenItemsDialog(false);
                      fetchSales();
                    } catch (err) {
                      console.error(err);
					  setErrorMessage("Failed to cancel sale.");

                    }
                  },
                  "Confirm Cancel Sale",
                  "Are you sure you want to cancel this sale?"
                )
              }
            >
              Cancel Sale
            </Button>

            <Button
              variant="contained"
              color="success"
              disabled={items.length === 0 || selectedSale?.status === "CANCELLED" || selectedSale?.status === "COMPLETED"}
              onClick={() =>
                openConfirm(
                  async () => {
                    try {
                      const res = await fetch(`${SALES_API}/${selectedSale.id}/status?status=COMPLETED`, { method: "PUT", headers: authHeaders() });
                      if (!res.ok) throw new Error("Failed to save sale");
                      setSales(prev => prev.map(s => s.id === selectedSale.id ? { ...s, status: "COMPLETED" } : s));
                      setSelectedSale(prev => ({ ...prev, status: "COMPLETED" }));
                      setOpenItemsDialog(false);
                      fetchSales();
                    } catch (err) {
                      console.error(err);
					  setErrorMessage("Failed to save sale.");

                    }
                  },
                  "Confirm Save Sale",
                  "Are you sure you want to save and complete this sale?"
                )
              }
            >
              Complete Sale
            </Button>
          </Box>
        </DialogContent>
      </Dialog>

      {/* Edit Item Dialog */}
      <Dialog open={openEditItem} onClose={() => setOpenEditItem(false)} fullWidth maxWidth="sm">
        <DialogTitle>Edit Item</DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <TextField label="Quantity" type="number" value={editItemForm.quantity} onChange={(e) => setEditItemForm({ ...editItemForm, quantity: e.target.value })} />
          <TextField label="Unit Price" type="number" value={editItemForm.unitPrice} disabled  />
          <Button
  variant="contained"
  onClick={() =>
    openConfirm(
      handleUpdateItem,
      "Confirm Edit Item",
      "Are you sure you want to save changes to this item?"
    )
  }
>
  Save
</Button>

        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <Dialog open={confirmDialog.open} onClose={closeConfirm}>
        <DialogTitle>{confirmDialog.title}</DialogTitle>
        <DialogContent>
          <Typography>{confirmDialog.message}</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeConfirm}>No</Button>
          <Button onClick={handleConfirm} color="primary">Yes</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
