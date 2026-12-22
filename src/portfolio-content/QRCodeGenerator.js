import { useEffect, useRef, useState } from "react";
import Download from "@mui/icons-material/DownloadRounded";
import "./QRCodeGenerator.css";

export default function QRCodeGenerator({ btnSound }) {
  const [image, setImage] = useState("");
  const [status, setStatus] = useState("");
  const request = useRef(null);
  const loading = status === "Generating...";

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => () => { if (image) URL.revokeObjectURL(image); }, [image]);

  async function generate(event) {
    event.preventDefault();
    const input = event.currentTarget.elements.content;
    if (!input.value.trim()) {
      input.focus();
      setStatus("Enter text or a URL first.");
      return;
    }
    if (request.current) return;
    btnSound();
    setImage("");
    setStatus("Generating...");
    const controller = new AbortController();
    request.current = controller;
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const data = encodeURIComponent(input.value);
      const response = await fetch(
        "https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=" + data + "&format=jpeg",
        { signal: controller.signal }
      );
      if (!response.ok) throw new Error("QR service unavailable");
      const blob = await response.blob();
      if (!blob.type.startsWith("image/")) throw new Error("Invalid image");
      setImage(URL.createObjectURL(blob));
      setStatus("QR code ready");
    } catch {
      setStatus("Could not generate a code. Please try again.");
    } finally {
      clearTimeout(timer);
      request.current = null;
    }
  }

  return (
    <section className="qr-tool">
      <div className="work-intro">
        <h1>QR code generator<span>.</span></h1>
      </div>
      <form onSubmit={generate}>
        <label htmlFor="qr-content">Text or URL</label>
        <div>
          <input type="text" name="content" id="qr-content" placeholder="https://example.com"
            readOnly={loading} onChange={() => { setImage(""); setStatus(""); }} />
          <button disabled={loading}>Generate</button>
        </div>
        <small>QR Server receives the text you submit. Keep private information out of your code.</small>
      </form>
      <p role="status">{status}</p>
      {image && (
        <div className="qr-result">
          <img src={image} width="400" height="400" alt="Generated QR code" />
          <a href={image} download="qrcode.jpeg" onClick={btnSound}>
            <Download /> Download JPEG
          </a>
          <button onClick={() => { btnSound(); setImage(""); setStatus(""); }}>Close</button>
        </div>
      )}
    </section>
  );
}
