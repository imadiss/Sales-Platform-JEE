import { Outlet } from "react-router-dom";
import SideBar from "./SideBar";
import TopBar from "./TopBar";
import { Box } from "@mui/material";

const ManagerLayout = () => {
  return (
    <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <SideBar />
      <Box sx={{ 
        display: 'flex', 
        flexDirection: 'column', 
        flex: 1,
        overflow: 'hidden'
      }}>
        <TopBar />
        <Box sx={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default ManagerLayout;