import { useState } from "react";
import Send from "@mui/icons-material/SendRounded";
import emailjs from "@emailjs/browser";
import "./Contact.css";

export default function Contact({ btnSound }) {
  const [status, setStatus] = useState("");
  const sending = status === "pending";

  async function sendEmail(event) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    if (!form.elements.message.value.trim()) {
      setStatus("empty");
      form.elements.message.focus();
      return;
    }
    setStatus("pending");
    try {
      await emailjs.sendForm("service_t9roolf", "template_xwgfxun", form, "2DPcLjKjvPiBDX_s5");
    } catch {
      setStatus("error");
      return;
    }
    form.reset();
    setStatus("sent");
    new Audio("/sounds/sent.mp3").play().catch(() => {});
  }

  return (
    <div className="contact-layout">
      <div className="work-intro">
        <h1>Contact<span>.</span></h1>
      </div>
      <form className="contact-form" onSubmit={sendEmail} onChange={() => setStatus("")}>
        <label htmlFor="email">Your email</label>
        <input id="email" name="email" type="email" autoComplete="email" required readOnly={sending} />
        <label htmlFor="message">Message</label>
        <textarea id="message" name="message" rows="7" required readOnly={sending} />
        <div className="contact-actions">
          <button type="submit" disabled={sending} onClick={btnSound}>
            {sending ? "Sending…" : "Send message"} <Send />
          </button>
          <p role="status">
            {status === "sent" && "Message sent. Thanks for reaching out!"}
            {status === "error" && "Your message didn’t send. Please try again."}
            {status === "empty" && "Please enter a message."}
          </p>
        </div>
      </form>
    </div>
  );
}
