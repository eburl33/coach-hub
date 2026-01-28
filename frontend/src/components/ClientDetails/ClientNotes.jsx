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

        {/* <Button
          type="button"
          variant="outlined"
          disabled={!dirty}
          onClick={() => {
            updateText();
            setDirty(false);
          }}
          sx={{
            borderColor: "rgba(16, 24, 40, 0.2)",
            color: "var(--text)",
            "&:hover": { borderColor: "rgba(16, 24, 40, 0.35)" },
            textTransform: "none",
            fontWeight: 700,
          }}
        >
          Save
        </Button> */}
      </div>

      <Stack spacing={1}>
        <TextField
          label="Trainer notes"
          value={notes ?? ""}
          placeholder="Notes display/edit will go here (trainer-only notes)."
          onChange={(e) => {
            setDirty(true);
            handleChange(e);
          }}
          onBlur={() => {
            // autosave on blur (keeps the existing functionality)
            updateText();
            setDirty(false);
          }}
          multiline
          minRows={8}
          fullWidth
        />

        <p className="muted" style={{ margin: 0 }}>
          Autosaves when you click away.
        </p>
      </Stack>
    </section>
  );
}
