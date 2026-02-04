import { useState, useEffect } from "react";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";

export default function ClientNotes({ notes, handleChange, updateText }) {
  const [dirty, setDirty] = useState(false);

  // when notes change from parent (client switch/load), reset dirty state
  useEffect(() => {
    setDirty(false);
  }, [notes]);

  return (
    <section className="panel">
      <div className="panelHeader">
        <h2>Notes</h2>
      </div>

      <Stack
        spacing={1}
        style={{
          flex: 1,
          overflowY: "auto",
          paddingRight: 4,
          paddingTop: 6,
        }}
      >
        <TextField
          label="Trainer notes"
          value={notes ?? ""}
          onChange={(e) => {
            setDirty(true);
            handleChange(e);
          }}
          onBlur={() => {
            updateText();
            setDirty(false);
          }}
          multiline
          sx={{
            "& .MuiInputBase-root": {
              height: 240,
            },
            "& textarea": {
              height: "100% !important",
              overflowY: "auto !important",
              resize: "none",
            },
          }}
        />

        <p className="muted" style={{ margin: 0 }}>
          Autosaves when you click away.
        </p>
      </Stack>
    </section>
  );
}
