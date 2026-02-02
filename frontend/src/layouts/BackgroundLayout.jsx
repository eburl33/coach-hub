export default function BackgroundLayout({ children }) {
  return (
    <div className="bgWrap">
      <div className="bgOverlay" />
      <div className="bgContent">{children}</div>
    </div>
  );
}
