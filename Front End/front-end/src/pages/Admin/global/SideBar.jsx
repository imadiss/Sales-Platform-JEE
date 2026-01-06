import { useState } from "react";
import { Sidebar, Menu, MenuItem } from "react-pro-sidebar";
import { Box, IconButton, Typography, useTheme } from "@mui/material";
import { Link } from "react-router-dom";
import { colorTokens } from "../../../theme";

// ICONS
import DashboardIcon from "@mui/icons-material/Dashboard";
import PeopleIcon from "@mui/icons-material/People";
import CategoryIcon from "@mui/icons-material/Category";
import InventoryIcon from "@mui/icons-material/Inventory";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import ReceiptIcon from "@mui/icons-material/Receipt";
import BarChartIcon from "@mui/icons-material/BarChart";
import PieChartIcon from "@mui/icons-material/PieChart";
import TimelineIcon from "@mui/icons-material/Timeline";
import SettingsIcon from "@mui/icons-material/Settings";
import LogoutIcon from "@mui/icons-material/Logout";
import MenuOutlinedIcon from "@mui/icons-material/MenuOutlined";
import SmartToyIcon from "@mui/icons-material/SmartToy"; // AI icon


// PROFILE IMAGE
const userImage = "/assets/user.png"; // place this in public/assets

// Sidebar item component
const Item = ({ title, to, icon, selected, setSelected }) => {
  const theme = useTheme();
  const colors = colorTokens(theme.palette.mode);

  return (
    <MenuItem
      active={selected === title}
      icon={icon}
      component={<Link to={to} />}
      onClick={() => setSelected(title)}
      style={{ color: colors.grey[700] }}
    >
      <Typography>{title}</Typography>
    </MenuItem>
  );
};


const AdminSidebar = () => {
  const theme = useTheme();
  const colors = colorTokens(theme.palette.mode);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [selected, setSelected] = useState("Dashboard");

const user = JSON.parse(localStorage.getItem("user"))

  return (
    <Box
      sx={{
        height: "100vh",
        display: "flex",
        "& .ps-sidebar-root": {
          background: `${colors.primary[900]} !important`, // deep black
          height: "100%",
          display: "flex",
          flexDirection: "column",
        },
        "& .ps-menu-button": {
          backgroundColor: "transparent !important",
          padding: "5px 20px !important",
        },
        "& .ps-menu-button:hover": {
          color: `${colors.greenAccent[500]} !important`, // hover green
        },
        "& .ps-active": {
          color: `${colors.greenAccent[500]} !important`, // active green
        },
      }}
    >
      <Sidebar
        collapsed={isCollapsed}
        style={{ height: "100%", display: "flex", flexDirection: "column" }}
      >
        <Menu
          style={{
            flexGrow: 1,
            display: "flex",
            flexDirection: "column",
            overflowY: "auto",
          }}
        >
          {/* LOGO / HEADER */}
          <MenuItem
            onClick={() => setIsCollapsed(!isCollapsed)}
            icon={isCollapsed ? <MenuOutlinedIcon /> : undefined}
            style={{ margin: "10px 0 20px 0", color: colors.grey[100] }}
          >
            {!isCollapsed && (
              <Box display="flex" justifyContent="space-between" ml="15px">
                <Typography variant="h4" color={colors.grey[700]}>
                  
                </Typography>
                <IconButton onClick={() => setIsCollapsed(!isCollapsed)}>
                  <MenuOutlinedIcon sx={{ color: colors.grey[700] }} />
                </IconButton>
              </Box>
            )}
          </MenuItem>

          {/* USER PROFILE */}
          {!isCollapsed && (
            <Box mb="25px">
              <Box display="flex" justifyContent="center">
                <img
                  src={userImage}
                  alt="profile"
                  width="100"
                  height="100"
                  style={{ borderRadius: "50%" }}
                />
              </Box>
              <Box textAlign="center">
                <Typography
                  variant="h2"
                  color={colors.grey[700]}
                  fontWeight="bold"
                  sx={{ m: "10px 0 0 0" }}
                >
					{user.name}
                </Typography>
                <Typography variant="h5" color={colors.greenAccent[500]}>
                  	{user.role}
                </Typography>
              </Box>
            </Box>
          )}

          {/* MAIN SECTION */}
          <Item title="Dashboard" to="/admin/dashboard" icon={<DashboardIcon />} selected={selected} setSelected={setSelected} />

          {/* MANAGEMENT SECTION */}
          {!isCollapsed && (
            <Typography variant="h6" color={colors.grey[700]} sx={{ m: "15px 0 5px 20px" }}>
              MANAGEMENT
            </Typography>
          )}

          <Item title="Users" to="/admin/users" icon={<PeopleIcon />} selected={selected} setSelected={setSelected} />
          <Item title="Products" to="/admin/products" icon={<InventoryIcon />} selected={selected} setSelected={setSelected} />
          <Item title="Categories" to="/admin/categories" icon={<CategoryIcon />} selected={selected} setSelected={setSelected} />
          <Item title="Sales" to="/admin/sales" icon={<MonetizationOnIcon />} selected={selected} setSelected={setSelected} />
		  

          {/* ANALYTICS SECTION */}
          {!isCollapsed && (
            <Typography variant="h6" color={colors.grey[700]} sx={{ m: "15px 0 5px 20px" }}>
              ANALYTICS
            </Typography>
          )}

          <Item title="Bar Chart" to="/admin/charts/bar" icon={<BarChartIcon />} selected={selected} setSelected={setSelected} />
          <Item title="Pie Chart" to="/admin/charts/pie" icon={<PieChartIcon />} selected={selected} setSelected={setSelected} />
          <Item title="Line Chart" to="/admin/charts/line" icon={<TimelineIcon />} selected={selected} setSelected={setSelected} />
		  <Item 
  title="AI" 
  to="/admin/ai" 
  icon={<SmartToyIcon />} 
  selected={selected} 
  setSelected={setSelected} 
/>


          {/* SETTINGS / LOGOUT */}
          {!isCollapsed && (
            <Typography variant="h6" color={colors.grey[700]} sx={{ m: "15px 0 5px 20px" }}>
              SYSTEM
            </Typography>
          )}

          <Item title="Settings" to="/admin/settings" icon={<SettingsIcon />} selected={selected} setSelected={setSelected} />
          <Item title="Logout" to="logout" icon={<LogoutIcon />} selected={selected} setSelected={setSelected} />
        </Menu>
      </Sidebar>
    </Box>
  );
};

export default AdminSidebar;
