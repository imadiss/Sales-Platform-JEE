import React, { useState, useEffect } from "react";
import {
  Box,
  IconButton,
  Badge,
  Popover,
  Typography,
  List,
  ListItem,
  ListItemText,
  Snackbar,
} from "@mui/material";
import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";

const API_URL = "http://localhost:8080/alerts";

const Alert = () => {
  const [alerts, setAlerts] = useState([]); // all alerts
  const [newAlert, setNewAlert] = useState(null); // instant popup
  const [anchorEl, setAnchorEl] = useState(null);

  // Fetch alerts every 5 seconds
  useEffect(() => {
    const fetchAlerts = async () => {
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

        if (data.length > 0) {
          // show popup only for the latest NEW alert
          const latestNewAlert = data.find(a => a.status === "NEW");
          if (latestNewAlert) setNewAlert(latestNewAlert);

          // merge new alerts into history, avoid duplicates
          setAlerts(prev => {
            const existingIds = new Set(prev.map(a => a.id));
            const newItems = data.filter(a => !existingIds.has(a.id));
            return [...newItems, ...prev];
          });
        }
      } catch (err) {
        console.error("Failed fetching alerts", err);
      }
    };

    fetchAlerts(); // initial fetch
    const interval = setInterval(fetchAlerts, 5000);
    return () => clearInterval(interval);
  }, []);

  // Count unread alerts
  const unreadCount = alerts.filter(a => a.status === "NEW").length;

  // Popover handlers
  const handleClick = async (event) => {
    setAnchorEl(event.currentTarget);

    // Mark all unread alerts as read
    const unreadIds = alerts.filter(a => a.status === "NEW").map(a => a.id);
    if (unreadIds.length > 0) {
      try {
        const token = localStorage.getItem("token");
        await fetch(`${API_URL}/mark-read`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(unreadIds),
        });

        // update local state to read
        setAlerts(prev =>
          prev.map(a =>
            unreadIds.includes(a.id) ? { ...a, status: "READ" } : a
          )
        );
      } catch (err) {
        console.error("Failed to mark alerts as read", err);
      }
    }
  };

  const handleClose = () => setAnchorEl(null);
  const open = Boolean(anchorEl);

  return (
    <Box>
      {/* Notification Icon with badge for unread alerts */}
      <IconButton onClick={handleClick}>
        <Badge badgeContent={unreadCount} color="error">
          <NotificationsOutlinedIcon />
        </Badge>
      </IconButton>

      {/* Popover for alert history */}
      <Popover
  open={open}
  anchorEl={anchorEl}
  onClose={handleClose}
  anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
  transformOrigin={{ vertical: "top", horizontal: "right" }}
  sx={{ "& .MuiPopover-paper": { borderRadius: 2, boxShadow: 4, minWidth: 320 } }}
>
  <Box p={1}>
    {/* Header */}
    <Box
      sx={{
        bgcolor: "primary.main",
        color: "red",
        p: 1.5,
        borderTopLeftRadius: 8,
        borderTopRightRadius: 8,
        mb: 1,
      }}
    >
      <Typography variant="h6" sx={{ fontWeight: "bold" }}>
        Alerts
      </Typography>
      <Typography variant="body2">
        {unreadCount} unread
      </Typography>
    </Box>

    {/* Alert list */}
    <List dense sx={{ maxHeight: 300, overflowY: "auto", bgcolor: "background.paper" }}>
      {alerts.length > 0 ? (
        alerts.map((a) => (
          <ListItem
            key={a.id}
            sx={{
              mb: 0.5,
              borderRadius: 1,
              p: 1,
              bgcolor: a.status === "NEW" ? "secondary.light" : "black.200",
              "&:hover": { bgcolor: a.status === "NEW" ? "secondary.main" : "grey.700" },
            }}
          >
            <ListItemText
              primary={a.alertType}
              secondary={
                a.productId
                  ? `Product ID: ${a.productId}`
                  : `Category ID: ${a.categoryId}`
              }
            />
          </ListItem>
        ))
      ) : (
        <Typography variant="body2" sx={{ p: 1, textAlign: "center", color: "text.secondary" }}>
          No alerts
        </Typography>
      )}
    </List>
  </Box>
</Popover>


      {/* Snackbar for latest NEW alert */}
      {newAlert && (
        <Snackbar
          open={true}
          autoHideDuration={4000}
          onClose={() => setNewAlert(null)}
          message={`${newAlert.alertType} ${
            newAlert.productId
              ? `(Product ID: ${newAlert.productId})`
              : `(Category ID: ${newAlert.categoryId})`
          }`}
        />
      )}
    </Box>
  );
};

export default Alert;
