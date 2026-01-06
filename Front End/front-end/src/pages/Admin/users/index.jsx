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
  Chip,
  Typography,
  useTheme,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Tooltip,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Search as SearchIcon,
  LockReset as LockResetIcon,
} from "@mui/icons-material";

import { jsPDF } from "jspdf";
import "jspdf-autotable";
import autoTable from "jspdf-autotable";
import Papa from "papaparse";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";




const API_URL = "http://localhost:8080/users";

export default function UserManagement() {
  const theme = useTheme();
  const tokens = theme.palette;

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  const [selection, setSelection] = useState([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmPayload, setConfirmPayload] = useState({});

  const [editOpen, setEditOpen] = useState(false);
  const [formData, setFormData] = useState({
    id: null,
    username: "",
    email: "",
    role: "USER",
    status: "ACTIVE",
  });

  const [pwdOpen, setPwdOpen] = useState(false);
  const [pwdValue, setPwdValue] = useState("");

  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [pageSize, setPageSize] = useState(7);

  const menuProps = {
    PaperProps: { style: { maxHeight: 200 } },
    getContentAnchorEl: null,
  };

  // Fetch users with JWT token
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token"); // JWT from login
      const res = await fetch(API_URL, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed fetching users", err);
      setUsers([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filtered = users.filter((u) => {
    const matchesQuery =
      !query ||
      [u.fullName, u.email].join(" ").toLowerCase().includes(query.toLowerCase());
    const matchesRole = !roleFilter || u.role === roleFilter;
    const matchesStatus =
      !statusFilter ||
      (statusFilter === "ACTIVE" ? u.enabled : !u.enabled);
    return matchesQuery && matchesRole && matchesStatus;
  });

  const openConfirm = (payload) => {
    setConfirmPayload(payload);
    setConfirmOpen(true);
  };

const handleConfirm = async () => {
  const { type, id } = confirmPayload;
  setConfirmOpen(false);
  const token = localStorage.getItem("token");

  if (type === "delete") {
    await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    fetchUsers();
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
    fetchUsers();
  }
};


  const handleDeleteSelected = () => {
    openConfirm({ type: "bulk-delete" });
  };

  const handleOpenEdit = (user = null) => {
    if (user) {
      setFormData({
        id: user.id,
        username: user.fullName,
        email: user.email,
        role: user.role,
        status: user.enabled ? "ACTIVE" : "SUSPENDED",
      });
    } else {
      setFormData({ id: null, username: "", email: "", role: "USER", status: "ACTIVE" });
    }
    setEditOpen(true);
  };


 



const exportCSV = () => {
  if (!filtered || filtered.length === 0) return;

  const csvData = filtered.map(({ id, fullName, email, role, enabled }) => ({
    ID: id,
    Username: fullName,
    Email: email,
    Role: role,
    Status: enabled ? "ACTIVE" : "SUSPENDED",
  }));

  const csv = Papa.unparse(csvData, {
    quotes: true,    // force quotes around all values
    skipEmptyLines: true
  });

  // Add UTF-8 BOM for Excel
  const BOM = "\uFEFF";
  const blob = new Blob([BOM + csv], { type: "text/csv;charset=utf-8;" });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "users.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
};



const exportPDF = () => {
  const doc = new jsPDF();
  const tableColumn = ["ID", "Username", "Email", "Role", "Status"];
  const tableRows = filtered.map(({ id, fullName, email, role, enabled }) => [
    id,
    fullName,
    email,
    role,
    enabled ? "ACTIVE" : "SUSPENDED",
  ]);

  autoTable(doc,{
    head: [tableColumn],
    body: tableRows,
    styles: { fontSize: 10 },
    headStyles: { fillColor: theme.palette.primary.dark, textColor: theme.palette.secondary.main },
  });

  doc.save("users.pdf");
};


  const [errors, setErrors] = useState({}); // for form validation messages

const validateForm = () => {
  const newErrors = {};

  // Full name
  if (!formData.username || formData.username.trim().length < 2) {
    newErrors.username = "Full name must be at least 2 characters";
  } else if (formData.username.trim().length > 100) {
    newErrors.username = "Full name cannot exceed 100 characters";
  }

  // Email
  if (!formData.email) {
    newErrors.email = "Email is required";
  } else {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      newErrors.email = "Invalid email format";
    }
  }

  // Role
  if (!formData.role) {
    newErrors.role = "Role is required";
  }

  // Status
  if (!formData.status) {
    newErrors.status = "Status is required";
  }

  // Password (required only on create)
  if (!formData.id && (!formData.password || formData.password.length < 6)) {
    newErrors.password = "Password must be at least 6 characters";
  }

  setErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};



const handleSave = async () => {
  if (!validateForm()) return; // stop if frontend validation fails

  const payload = {
    fullName: formData.username,
    email: formData.email,
    role: formData.role,
    enabled: formData.status === "ACTIVE",
    passwordHash: formData.password || undefined, // only send if set
  };

  try {
    const token = localStorage.getItem("token");
    const res = await fetch(formData.id ? `${API_URL}/${formData.id}` : API_URL, {
      method: formData.id ? "PUT" : "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setErrors({ general: data?.message || "Server error" });
    } else {
      setEditOpen(false);
      fetchUsers();
    }
  } catch (err) {
    console.error(err);
    setErrors({ general: "Network or server error" });
  }
};




  const openPwdReset = (user) => {
    setFormData(user);
    setPwdValue("");
    setPwdOpen(true);
  };

  const handleResetPwd = async () => {
    if (!formData.id) return;
    await fetch(`${API_URL}/${formData.id}/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pwdValue }),
    });
    setPwdOpen(false);
    fetchUsers();
  };

  const columns = [
    { field: "id", headerName: "ID", type: "number", width: 90 },
    { field: "fullName", headerName: "Username", flex: 1, minWidth: 150 },
    { field: "email", headerName: "Email", flex: 1, minWidth: 180 },
    {
      field: "role",
      headerName: "Role",
      width: 130,
      renderCell: (params) => (
        <Chip
          label={params.value}
          size="small"
          sx={{
            color: theme.palette.secondary.main,
            borderColor: theme.palette.secondary.main,
            borderWidth: 1,
            borderStyle: "solid",
          }}
        />
      ),
    },
    {
  field: "status",
  headerName: "Status",
  width: 130,
  renderCell: (params) => {
    const status = params?.row?.enabled ? "ACTIVE" : "SUSPENDED";
    return (
      <Chip
        label={status}
        size="small"
        sx={{
          borderColor: status === "ACTIVE" ? theme.palette.secondary.main : theme.palette.warning.main,
          color: status === "ACTIVE" ? theme.palette.secondary.main : theme.palette.warning.main,
          borderWidth: 1,
          borderStyle: "solid",
        }}
      />
    );
  },
},

    {
      field: "actions",
      headerName: "Actions",
      width: 220,
      renderCell: (params) => (
        <Box sx={{ display: "flex", gap: 1 }}>
          <Tooltip title="Edit User">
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
          <Tooltip title="Delete User">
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
          <Tooltip title="Reset Password">
            <IconButton
              size="small"
              onClick={() => openPwdReset(params.row)}
              sx={{
                color: theme.palette.secondary.main,
                "&:hover": { color: theme.palette.primary.light },
              }}
            >
              <LockResetIcon />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  return (
    <Box sx={{ p: 3, bgcolor: theme.palette.background.default }}>
      <Typography
        variant="h5"
        sx={{ mb: 2, color: theme.palette.grey[100] }}
      >
        User Management
      </Typography>

      {/* Controls Row */}
      <Box sx={{ display: "flex", gap: 2, mb: 2, alignItems: "center" }}>
        <TextField
          size="small"
          placeholder="Search username or email..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <SearchIcon sx={{ mr: 1, color: theme.palette.grey[300] }} />
            ),
          }}
          sx={{ input: { color: theme.palette.grey[100] } }}
        />

        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel sx={{ color: theme.palette.grey[300] }}>Role</InputLabel>
          <Select
            value={roleFilter}
            label="Role"
            onChange={(e) => setRoleFilter(e.target.value)}
            MenuProps={menuProps}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="ADMIN">ADMIN</MenuItem>
            <MenuItem value="MANAGER">MANAGER</MenuItem>
            <MenuItem value="ANALYST">ANALYST</MenuItem>
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel sx={{ color: theme.palette.grey[300] }}>Status</InputLabel>
          <Select
            value={statusFilter}
            label="Status"
            onChange={(e) => setStatusFilter(e.target.value)}
            MenuProps={menuProps}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="ACTIVE">ACTIVE</MenuItem>
            <MenuItem value="SUSPENDED">SUSPENDED</MenuItem>
          </Select>
        </FormControl>

        <Box sx={{ flexGrow: 1 }} />
		<Button
  variant="outlined"
  startIcon={<FileDownloadIcon />}
  onClick={exportCSV}
  sx={{
    color: "white",
    borderColor: "white",
    "&:hover": { backgroundColor: "rgba(255,255,255,0.15)" },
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
          onClick={() => handleOpenEdit()}
        >
          Add User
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
  onSelectionModelChange={(newSelection) => setSelection(newSelection.map(String))}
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

      {/* Dialogs (Edit, Password, Confirmation) */}
      <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="sm" fullWidth>
  <DialogTitle sx={{ color: theme.palette.grey[100], bgcolor: theme.palette.primary.main }}>
    {formData.id ? "Edit User" : "Add User"}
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
    {/** Helper to render TextField with errors */}
    {["username", "email", "password"].map((field) => (
      <TextField
        key={field}
        label={field === "username" ? "Username" : field === "email" ? "Email" : "Password"}
        type={field === "password" ? "password" : "text"}
        value={formData[field] || ""}
        onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
        sx={{ input: { color: "white" } }}
        error={!!errors[field]}
        helperText={
          errors[field] ||
          (field === "password" && !formData.id
            ? "Password is required for new user"
            : field === "password"
            ? "Leave empty if you don't want to change password"
            : "")
        }
      />
    ))}

    {/** Role select */}
    <FormControl error={!!errors.role}>
      <InputLabel sx={{ color: theme.palette.grey[300] }}>Role</InputLabel>
      <Select
        value={formData.role}
        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
        MenuProps={menuProps}
        sx={{ color: "white" }}
      >
        {["ADMIN", "MANAGER", "ANALYST"].map((role) => (
          <MenuItem key={role} value={role}>
            {role}
          </MenuItem>
        ))}
      </Select>
      {errors.role && (
        <Typography sx={{ color: "red", fontSize: 12, mt: 0.5 }}>{errors.role}</Typography>
      )}
    </FormControl>

    {/** Status select */}
    <FormControl error={!!errors.status}>
      <InputLabel sx={{ color: theme.palette.grey[300] }}>Status</InputLabel>
      <Select
        value={formData.status}
        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
        MenuProps={menuProps}
        sx={{ color: "white" }}
      >
        <MenuItem value="ACTIVE">ACTIVE</MenuItem>
        <MenuItem value="SUSPENDED">SUSPENDED</MenuItem>
      </Select>
      {errors.status && (
        <Typography sx={{ color: "red", fontSize: 12, mt: 0.5 }}>{errors.status}</Typography>
      )}
    </FormControl>

    {/** General error from backend */}
    {errors.general && (
      <Typography sx={{ color: "red", mt: 1, textAlign: "center" }}>{errors.general}</Typography>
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


      <Dialog open={pwdOpen} onClose={() => setPwdOpen(false)}>
        <DialogTitle sx={{ color: "white", bgcolor: theme.palette.primary.main }}>
          Reset Password
        </DialogTitle>
        <DialogContent sx={{ bgcolor: theme.palette.primary.main }}>
          <TextField
            fullWidth
            type="password"
            label="New password"
            value={pwdValue}
            onChange={(e) => setPwdValue(e.target.value)}
            sx={{ input: { color: "white" } }}
          />
        </DialogContent>
        <DialogActions sx={{ bgcolor: theme.palette.primary.main }}>
          <Button onClick={() => setPwdOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            sx={{ bgcolor: theme.palette.secondary.main }}
            onClick={handleResetPwd}
          >
            Reset
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle sx={{ color: "white", bgcolor: theme.palette.primary.main }}>
          Confirm
        </DialogTitle>
        <DialogContent sx={{ bgcolor: theme.palette.primary.main }}>
          <Typography sx={{ color: "white" }}>
            Are you sure you want to{" "}
            {confirmPayload.type === "bulk-delete"
              ? `delete ${selection.length} users`
              : "delete this user"}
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
