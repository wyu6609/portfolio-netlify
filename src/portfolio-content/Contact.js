import { useState } from "react";
import Send from "@mui/icons-material/SendRounded";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";
import emailjs from "@emailjs/browser";
import "./Contact.css";

export default function Contact() {
  const [status, setStatus] = useState("");
  const [receipt, setReceipt] = useState(null);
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
    const senderEmail = form.elements.email.value;
    const sentMessage = form.elements.message.value;
    setStatus("pending");
    try {
      await emailjs.sendForm("service_t9roolf", "template_xwgfxun", form, "2DPcLjKjvPiBDX_s5");
    } catch {
      setStatus("error");
      setReceipt({ senderEmail, message: sentMessage, sent: false });
      return;
    }
    form.reset();
    setStatus("sent");
    setReceipt({ senderEmail, message: sentMessage, sent: true });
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
          <button type="submit" disabled={sending}>
            {sending ? "Sending…" : "Send message"} <Send />
          </button>
          <p role="status">
            {status === "sent" && "Message sent. Thanks for reaching out!"}
            {status === "error" && "Your message didn’t send. Please try again."}
            {status === "empty" && "Please enter a message."}
          </p>
        </div>
      </form>
      <Dialog
        open={Boolean(receipt)}
        onClose={() => setReceipt(null)}
        aria-labelledby="contact-receipt-title"
        aria-describedby="contact-receipt-status"
        fullWidth
        maxWidth="sm"
      >
        {receipt && (
          <>
            <DialogTitle
              id="contact-receipt-title"
              sx={{ color: receipt.sent ? "success.main" : "error.main" }}
            >
              Message receipt
            </DialogTitle>
            <DialogContent dividers>
              <Typography
                id="contact-receipt-status"
                role={receipt.sent ? "status" : "alert"}
                sx={{ mb: 2 }}
              >
                {receipt.sent
                  ? "Message sent successfully."
                  : "Message was not sent. Please close this receipt and try again."}
              </Typography>
              <Typography component="p" sx={{ mb: 2, overflowWrap: "anywhere" }}>
                <strong>Sender email:</strong> {receipt.senderEmail}
              </Typography>
              <Typography component="p" variant="subtitle2">
                Message
              </Typography>
              <Typography component="p" className="contact-receipt-message">
                {receipt.message}
              </Typography>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setReceipt(null)}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </div>
  );
}
