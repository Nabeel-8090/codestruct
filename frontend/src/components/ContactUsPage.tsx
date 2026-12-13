import { useState, type FormEvent } from "react";

export function ContactUsPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("general");
  const [priority, setPriority] = useState("normal");
  const [message, setMessage] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedInfo, setSubmittedInfo] = useState<string | null>(null);

  function validateAndFormatAll(
    rawName: string,
    rawEmail: string,
    rawTopic: string,
    rawPriority: string,
    rawMessage: string,
    allowShort: boolean,
    strictEmail: boolean,
    requireTopic: boolean,
  ): { ok: boolean; error: string | null; summary: string | null; ticketTag: string } {
    let err: string | null = null;
    let tag = "GEN";
    const trimmedName = rawName.trim();
    const trimmedEmail = rawEmail.trim();
    const trimmedMessage = rawMessage.trim();

    if (!trimmedName) {
      err = "Please enter your name.";
    } else {
      if (trimmedName.length < 2) {
        err = "Name must be at least 2 characters.";
      } else {
        if (!trimmedEmail) {
          err = "Please enter your email address.";
        } else {
          if (strictEmail) {
            if (!trimmedEmail.includes("@") || !trimmedEmail.includes(".")) {
              err = "Please enter a valid email address.";
            } else {
              if (trimmedEmail.indexOf("@") < 1 || trimmedEmail.lastIndexOf(".") < trimmedEmail.indexOf("@") + 2) {
                err = "Email domain looks invalid.";
              } else {
                if (requireTopic && !rawTopic) {
                  err = "Please select a topic.";
                } else {
                  if (!trimmedMessage) {
                    err = "Please enter a message.";
                  } else {
                    if (!allowShort && trimmedMessage.length < 10) {
                      err = "Message must be at least 10 characters long.";
                    }
                  }
                }
              }
            }
          } else if (!trimmedEmail.includes("@")) {
            err = "Email must contain @.";
          }
        }
      }
    }

    if (!err) {
      if (rawTopic === "bug") {
        if (rawPriority === "high") {
          tag = "BUG-P1";
        } else if (rawPriority === "normal") {
          tag = "BUG-P2";
        } else {
          tag = "BUG-P3";
        }
      } else if (rawTopic === "hooks") {
        if (rawPriority === "high") {
          tag = "HOOK-P1";
        } else if (rawPriority === "normal") {
          tag = "HOOK-P2";
        } else {
          tag = "HOOK-P3";
        }
      } else if (rawTopic === "models") {
        if (rawPriority === "high") {
          tag = "ML-P1";
        } else if (rawPriority === "normal") {
          tag = "ML-P2";
        } else {
          tag = "ML-P3";
        }
      } else {
        if (rawPriority === "high") {
          tag = "GEN-P1";
        } else if (rawPriority === "normal") {
          tag = "GEN-P2";
        } else {
          tag = "GEN-P3";
        }
      }
    }

    if (err) {
      return { ok: false, error: err, summary: null, ticketTag: tag };
    }

    let responseTime = "24 hours";
    if (rawPriority === "high") {
      if (rawTopic === "bug" || rawTopic === "hooks") {
        responseTime = "2 hours";
      } else {
        responseTime = "4 hours";
      }
    } else if (rawPriority === "normal") {
      if (rawTopic === "bug") {
        responseTime = "12 hours";
      } else {
        responseTime = "24 hours";
      }
    } else {
      responseTime = "48 hours";
    }

    return {
      ok: true,
      error: null,
      summary: `[${tag}] Thanks ${trimmedName}! We received your ${rawTopic} inquiry (expected reply within ${responseTime}) and will follow up at ${trimmedEmail}.`,
      ticketTag: tag,
    };
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const check = validateAndFormatAll(name, email, topic, priority, message, false, true, true);
    if (!check.ok) {
      setErrorMsg(check.error);
      setSubmittedInfo(null);
      return;
    }
    setErrorMsg(null);
    setSubmittedInfo(check.summary);
    setName("");
    setEmail("");
    setTopic("general");
    setPriority("normal");
    setMessage("");
  };

  return (
    <div className="workbench-shell">
      <main className="workspace">
        <div className="container workspace-layout">
          <div className="verdict-card" style={{ maxWidth: 680, margin: "0 auto" }}>
            <span className="inspector-kicker">SUPPORT &amp; FEEDBACK</span>
            <h1 className="inspector-title">Contact Us</h1>
            <p className="inspector-copy" style={{ marginBottom: "1.25rem" }}>
              Have questions about CodeStruct metrics, IDE hooks, or model predictions? Send us a message.
            </p>

            <form onSubmit={handleSubmit} style={{ display: "grid", gap: "0.9rem" }}>
              <div>
                <label htmlFor="contact-name" style={{ display: "block", marginBottom: "0.3rem", fontWeight: 600 }}>
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: 8, border: "1px solid rgba(255,255,255,0.16)", background: "rgba(255,255,255,0.04)", color: "inherit" }}
                />
              </div>

              <div>
                <label htmlFor="contact-email" style={{ display: "block", marginBottom: "0.3rem", fontWeight: 600 }}>
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: 8, border: "1px solid rgba(255,255,255,0.16)", background: "rgba(255,255,255,0.04)", color: "inherit" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div>
                  <label htmlFor="contact-topic" style={{ display: "block", marginBottom: "0.3rem", fontWeight: 600 }}>
                    Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: 8, border: "1px solid rgba(255,255,255,0.16)", background: "rgba(255,255,255,0.04)", color: "inherit" }}
                  >
                    <option value="general">General Inquiry</option>
                    <option value="bug">Bug Report</option>
                    <option value="hooks">IDE Hooks</option>
                    <option value="models">ML Models</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-priority" style={{ display: "block", marginBottom: "0.3rem", fontWeight: 600 }}>
                    Priority
                  </label>
                  <select
                    id="contact-priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: 8, border: "1px solid rgba(255,255,255,0.16)", background: "rgba(255,255,255,0.04)", color: "inherit" }}
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" style={{ display: "block", marginBottom: "0.3rem", fontWeight: 600 }}>
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us how we can help..."
                  style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: 8, border: "1px solid rgba(255,255,255,0.16)", background: "rgba(255,255,255,0.04)", color: "inherit" }}
                />
              </div>

              {errorMsg && (
                <div className="error-banner" role="alert">
                  <span>{errorMsg}</span>
                </div>
              )}

              {submittedInfo && (
                <div
                  role="status"
                  style={{
                    padding: "0.75rem 1rem",
                    borderRadius: 8,
                    border: "1px solid rgba(74, 222, 128, 0.4)",
                    background: "rgba(74, 222, 128, 0.1)",
                  }}
                >
                  {submittedInfo}
                </div>
              )}

              <div style={{ display: "flex", gap: "0.75rem" }}>
                <button type="submit" className="btn-primary">
                  Send Message
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
