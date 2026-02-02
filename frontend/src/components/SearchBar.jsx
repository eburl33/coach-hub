import TextField from "@mui/material/TextField";

export default function SearchBar({ searchTerm, setSearchTerm }) {
  return (
    <TextField
      type="text"
      placeholder="Search Clients..."
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
    />
  );
}
