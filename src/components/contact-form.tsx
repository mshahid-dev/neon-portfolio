import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { messageSchema } from "@/lib/portfolio-schemas";
import { submitMessage } from "@/lib/portfolio.functions";

const MotionButton = motion.create(Button);

export default function ContactForm() {
  const save = useServerFn(submitMessage);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{ error: boolean; text: string } | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const result = messageSchema.safeParse({ name: data.get("name"), email: data.get("email"), message: data.get("message") });
    if (!result.success) { setFeedback({ error: true, text: result.error.issues[0]?.message ?? "Please check your details." }); return; }
    setPending(true);
    setFeedback(null);
    try {
      await save({ data: result.data });
      form.reset();
      setFeedback({ error: false, text: "Thank you! Your message has been received." });
    } catch { setFeedback({ error: true, text: "Your message could not be saved. Please try again." }); }
    finally { setPending(false); }
  }
  return (
    <form onSubmit={submit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <input name="name" aria-label="Name" placeholder="Name" autoComplete="name" required maxLength={100} className="rounded-xl border bg-input px-4 py-3 outline-none focus:border-primary" />
        <input name="email" aria-label="Email" type="email" placeholder="Email" autoComplete="email" required maxLength={255} className="rounded-xl border bg-input px-4 py-3 outline-none focus:border-primary" />
      </div>
      <textarea name="message" aria-label="Message" rows={5} placeholder="Tell me about your project" required maxLength={1000} className="rounded-xl border bg-input px-4 py-3 outline-none focus:border-primary" />
      <MotionButton type="submit" disabled={pending} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="glow h-auto rounded-xl bg-neon py-3 text-base font-semibold text-primary-foreground">{pending ? "Sending…" : "Send message"}</MotionButton>
      {feedback && <p role={feedback.error ? "alert" : "status"} className={feedback.error ? "text-sm text-secondary" : "text-sm text-primary"}>{feedback.text}</p>}
    </form>
  );
}