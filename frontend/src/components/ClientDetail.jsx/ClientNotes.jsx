export default function ClientNotes({ notes, handleChange, updateText }) {
  return (
    <section className="panel">
      <div className="panelHeader">
        <h2>Notes</h2>
      </div>
      {/* alters text area className and CSS styling  */}
      <textarea
        className="listItem"
        value={notes ?? ""}
        placeholder="Notes display/edit will go here (trainer-only notes)."
        onChange={handleChange}
        onBlur={updateText}
      ></textarea>
    </section>
  );
}
