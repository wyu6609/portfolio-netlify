import React, { useEffect, useState } from "react";
import { Alert, Box, Button, Card, IconButton, Snackbar, Tab, Tabs, TextField } from "@mui/material";
import Delete from "@mui/icons-material/DeleteOutlineRounded";
import Refresh from "@mui/icons-material/RefreshRounded";
import Locate from "@mui/icons-material/MyLocationRounded";
import useWeather from "../dashboard/Weather";

const directions = "N NNE NE ENE E ESE SE SSE S SSW SW WSW W WNW NW NNW".split(" ");
const heading = { fontSize: 22, fontWeight: 680, letterSpacing: "-.04em", m: 0 };
const textButton = { color: "var(--active)", minHeight: 44 };

function Conditions({ btnSound }) {
  const { reading, coords, locate, locating, locationError, refresh, loading, failed } = useWeather();
  const { humidity, pressure, windSpeed, windDirection, visibility, sunrise, sunset } = reading || {};
  const direction = directions[Math.round(windDirection / 22.5) % 16];
  const details = [
    ["Humidity", humidity, "%"],
    ["Pressure", pressure, " hPa"],
    ["Wind", windSpeed, " mph " + (direction || "")],
    ["Visibility", visibility, " km"],
    ["Sunrise", sunrise, ""],
    ["Sunset", sunset, ""],
  ];

  return (
    <Card component="section" sx={{ p: { xs: 2.5, sm: 4 }, minWidth: 0 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 1 }}>
        <Box component="h2" sx={heading}>Weather</Box>
        <Button startIcon={<Refresh />} disabled={loading || locating}
          onClick={() => { btnSound(); refresh(); }} sx={textButton}>
          {loading ? "Loading" : "Refresh"}
        </Button>
      </Box>
      {failed && <p role="status">Weather unavailable. Try refreshing in a moment.</p>}
      {reading && (
        <>
          <Box sx={{ display: "flex", gap: 1.5, alignItems: "center", my: 2, flexWrap: "wrap" }}>
            <Box sx={{ display: "flex", alignItems: "center", fontSize: 42, fontWeight: 660, letterSpacing: "-.055em" }}>
              {reading.icon && <img src={`https://openweathermap.org/img/wn/${reading.icon}@2x.png`}
                alt="" width="60" height="60" />}
              {reading.temp}°F
            </Box>
            <div>
              <strong>{[reading.city, reading.country].filter(Boolean).join(", ")}</strong>
              <Box sx={{ color: "text.secondary", fontSize: 14, "&::first-letter": { textTransform: "uppercase" } }}>
                {reading.description}
                {Number.isFinite(reading.feelsLike) && " · Feels like " + reading.feelsLike + "°F"}
              </Box>
            </div>
          </Box>
          <Box component="dl" sx={{
            display: "grid", gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(3, 1fr)" },
            gap: 2, mt: 3, mb: 0, pt: 2.5, borderTop: "1px solid var(--edge)",
            "& dt": { fontSize: 13, color: "text.secondary" },
            "& dd": { m: 0, fontWeight: 610 },
          }}>
            {details.map(([label, value, unit]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value == null || Number.isNaN(value) ? "Unavailable" : value + unit}</dd>
              </div>
            ))}
          </Box>
        </>
      )}
      {locate && !coords && (
        <Button sx={{ ...textButton, mt: 2 }} startIcon={<Locate />} disabled={locating}
          onClick={() => { btnSound(); locate(); }}>
          {locating ? "Locating…" : "Use my location"}
        </Button>
      )}
      {locationError && !coords && <div role="status">Location unavailable. Showing New York.</div>}
    </Card>
  );
}

const UserLogin = ({ btnSound }) => {
  const [tabValue, setTabValue] = useState(0);
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [registerForm, setRegisterForm] = useState({
    username: "",
    password: "",
    confirmPassword: "",
  });
  const [users, setUsers] = useState(() => JSON.parse(localStorage.getItem("portfolioUsers")) || []);
  const [currentUser, setCurrentUser] = useState(() => JSON.parse(localStorage.getItem("portfolioCurrentUser")));
  const [alert, setAlert] = useState({ open: false, message: "", severity: "info" });

  useEffect(() => {
    localStorage.setItem("portfolioUsers", JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("portfolioCurrentUser", JSON.stringify(currentUser));
    } else {
      localStorage.removeItem("portfolioCurrentUser");
    }
  }, [currentUser]);

  const showAlert = (message, severity = "info") => {
    setAlert({ open: true, message, severity });
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    // Clear forms when switching tabs
    setLoginForm({ username: "", password: "" });
    setRegisterForm({ username: "", password: "", confirmPassword: "" });
  };
  const handleLogin = (e) => {
    e.preventDefault();

    if (!loginForm.username || !loginForm.password) {
      showAlert("Please fill in all fields", "error");
      return;
    }

    // Check for default admin credentials
    if (loginForm.username === "admin" && loginForm.password === "admin") {
      const adminUser = {
        id: "admin",
        username: "admin",
        password: "admin",
        createdAt: new Date().toISOString(),
      };
      setCurrentUser(adminUser);
      showAlert(`Welcome back, Admin!`, "success");
      setLoginForm({ username: "", password: "" });
      return;
    }

    const user = users.find(
      (u) =>
        u.username === loginForm.username && u.password === loginForm.password
    );

    if (user) {
      setCurrentUser(user);
      showAlert(`Welcome back, ${user.username}!`, "success");
      setLoginForm({ username: "", password: "" });
    } else {
      showAlert("Invalid username or password", "error");
    }
  };

  const handleRegister = (e) => {
    e.preventDefault();

    if (
      !registerForm.username ||
      !registerForm.password ||
      !registerForm.confirmPassword
    ) {
      showAlert("Please fill in all fields", "error");
      return;
    }

    if (registerForm.password !== registerForm.confirmPassword) {
      showAlert("Passwords do not match", "error");
      return;
    }

    if (registerForm.password.length < 4) {
      showAlert("Password must be at least 4 characters long", "error");
      return;
    }

    if (users.some((u) => u.username === registerForm.username)) {
      showAlert("Username already exists", "error");
      return;
    }

    const newUser = {
      id: Date.now(),
      username: registerForm.username,
      password: registerForm.password,
      createdAt: new Date().toISOString(),
    };

    setUsers([...users, newUser]);
    showAlert(
      `Account created successfully for ${newUser.username}!`,
      "success"
    );
    setRegisterForm({ username: "", password: "", confirmPassword: "" });
  };

  const handleLogout = () => {
    setCurrentUser(null);
    showAlert("Logged out successfully", "info");
  };

  const handleDeleteUser = (userId) => {
    setUsers(users.filter((u) => u.id !== userId));
    if (currentUser && currentUser.id === userId) {
      setCurrentUser(null);
    }
    showAlert("User deleted successfully", "info");
  };

  const handleCloseAlert = () => {
    setAlert({ ...alert, open: false });
  };

  const register = tabValue === 1;
  const form = register ? registerForm : loginForm;
  const setForm = register ? setRegisterForm : setLoginForm;
  const change = event => setForm({ ...form, [event.target.name]: event.target.value });

  return (
    <Box sx={{ "& h1": { m: 0 }, "& p": { color: "text.secondary" }, overflowWrap: "anywhere" }}>
      <Box className="work-intro" sx={{ flexWrap: "wrap", gap: 2, mb: 3.5 }}>
        <h1>Weather<span>.</span></h1>
        {currentUser && (
          <Button variant="outlined" onClick={() => { btnSound(); handleLogout(); }} sx={textButton}>
            Log out
          </Button>
        )}
      </Box>
      {currentUser ? (
        <Box sx={{
          display: "grid", gridTemplateColumns: { xs: "1fr", md: "1.5fr 1fr" },
          alignItems: "start", gap: 3,
        }}>
          <Conditions btnSound={btnSound} />
          <Box component="section" sx={{ minWidth: 0, py: { md: 2 } }}>
            <Box component="h2" sx={heading}>Welcome, {currentUser.username}</Box>
            <Box component="p" sx={{ mt: 0.5, mb: 3, fontSize: 14 }}>
              Account created {new Date(currentUser.createdAt).toLocaleDateString()}
            </Box>
            <strong>Local accounts ({users.length})</strong>
            {!users.length && <p>No accounts registered in this browser.</p>}
            <Box component="ul" sx={{ listStyle: "none", p: 0, mt: 1 }}>
              {users.map(user => (
                <Box component="li" key={user.id} sx={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  py: 1.25, borderTop: "1px solid var(--edge)",
                }}>
                  <div>
                    {user.username}{user.id === currentUser.id && " (you)"}
                    <Box sx={{ fontSize: 13, color: "text.secondary" }}>
                      Created {new Date(user.createdAt).toLocaleDateString()}
                    </Box>
                  </div>
                  <IconButton aria-label={"Delete " + user.username} color="error"
                    onClick={() => { btnSound(); handleDeleteUser(user.id); }}>
                    <Delete />
                  </IconButton>
                </Box>
              ))}
            </Box>
          </Box>
        </Box>
      ) : (
        <Box sx={{
          display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr minmax(380px, 470px)" },
          gap: { xs: 2, md: 6 }, alignItems: "start", maxWidth: 1040,
        }}>
          <Box sx={{ maxWidth: 480, "& p": { mt: 0, mb: 1.5 } }}>
            <Box component="h2" sx={{ ...heading, mb: 1.5 }}>Try the weather demo</Box>
            <p>Sign in to see local conditions, wind, visibility and sun times.</p>
            <p>Use <strong>admin</strong> for both the username and password, or register a test account.</p>
            <Box component="p" sx={{ fontSize: 14 }}>
              This demo saves login details in your browser’s local storage. Never use a real password.
            </Box>
            {users.length > 0 && <small>Local accounts ({users.length})</small>}
          </Box>
          <Card sx={{ p: { xs: 2.5, sm: 4 }, pt: { xs: 1, sm: 1.5 }, minWidth: 0 }}>
            <Tabs value={tabValue} onChange={handleTabChange} variant="fullWidth" aria-label="Demo account"
              sx={{ borderBottom: "1px solid var(--edge)", "& .Mui-selected": { color: "var(--active)" } }}>
              <Tab label="Sign in" id="sign-in" aria-controls="account-form" onClick={btnSound} />
              <Tab label="Register" id="register" aria-controls="account-form" onClick={btnSound} />
            </Tabs>
            <div id="account-form" role="tabpanel" aria-labelledby={register ? "register" : "sign-in"}>
              <Box component="form" onSubmit={register ? handleRegister : handleLogin}
                autoComplete="off" sx={{ display: "grid", gap: 2.5, mt: 3 }}>
                <TextField required label="Username" name="username" value={form.username} onChange={change} />
                <TextField required label="Password" name="password" type="password" value={form.password}
                  onChange={change} helperText={register ? "At least 4 characters" : null} />
                {register && (
                  <TextField required label="Confirm password" name="confirmPassword" type="password"
                    value={registerForm.confirmPassword} onChange={change} />
                )}
                <Button variant="contained" type="submit" onClick={btnSound}
                  sx={{ minHeight: 46, color: "white", bgcolor: "var(--active)" }}>
                  {register ? "Create test account" : "View weather"}
                </Button>
              </Box>
            </div>
          </Card>
        </Box>
      )}
      <Snackbar open={alert.open} autoHideDuration={4000} onClose={handleCloseAlert}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
        <Alert onClose={() => { btnSound(); handleCloseAlert(); }} severity={alert.severity}>
          {alert.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default UserLogin;
