import TextField from "@mui/material/TextField";

export default function SearchBar({
  searchTerm,
  setSearchTerm,
  placeholder = "Search clients...",
  sx,
}) {
  return (
    <TextField
      placeholder={placeholder}
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
      size="small"
      fullWidth
      sx={{
        "& .MuiInputBase-root": { height: 40 },
        ...sx,
      }}
    />
  );
}
