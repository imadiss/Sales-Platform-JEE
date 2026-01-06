
import { Box, IconButton, useTheme } from "@mui/material"
import { ColorModeContext, colorTokens } from "../../../theme"
import { useContext } from "react"
import InputBase from "@mui/material/InputBase"
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined"
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined"
import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined"
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined"
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined"
import SearchIcon from "@mui/icons-material/Search"	
import Alert from "../../Admin/alerts"


const TopBar=() =>{
	const theme = useTheme();
	const colors = colorTokens(theme.palette.mode);
	const colorMode = useContext(ColorModeContext);
	return (<Box
  display="flex"
  justifyContent="flex-end"
  p="4px 8px"
  sx={{
    position: "relative",
    marginLeft: "auto",   // push box to the right
    borderRadius: "8px", // optional
    width: "auto",       // only as wide as content
  }}
>
  <Box display="flex" gap={1}>
  <IconButton onClick={colorMode.toggleColorMode}>
    {theme.palette.mode === "dark" ? <DarkModeOutlinedIcon /> : <LightModeOutlinedIcon />}
  </IconButton>

  <Alert />

  <IconButton>
    <SettingsOutlinedIcon />
  </IconButton>
  <IconButton>
    <PersonOutlinedIcon />
  </IconButton>
</Box>

</Box>);
};

export default TopBar;