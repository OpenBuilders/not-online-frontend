import { useState, type FormEvent } from 'react';
import { suggestSpot } from '@/api/radar';
import { AeroButton } from '@/components/shared/AeroButton';
import { MaterialIcon } from '@/components/shared/MaterialIcon';
import styles from './ShareSpotForm.module.css';

/**
 * "Found a great place? Share it with us." Two things only: a link to the
 * place and a few words from you. The rest — what kind of place, which
 * city, where exactly — we look up ourselves, so the form costs a tip
 * about as much as sending a friend a link. Where a tip goes is suggestSpot's
 * business (@/api/radar): this browser's storage until there is a server.
 */
export function ShareSpotForm({ onDone }: { onDone: () => void }) {
  const [link, setLink] = useState('');
  const [words, setWords] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (sending) return;
    if (!link.trim()) {
      setError('Paste a link to the place: Google Maps, its site or its Instagram.');
      return;
    }
    setSending(true);
    try {
      await suggestSpot({ link: link.trim(), words: words.trim() });
      setSent(true);
    } catch {
      setError('It did not go through. Check your connection and send it again.');
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className={styles.panel} role="status">
        <p className={styles.title}>Thanks, we have it</p>
        <p className={styles.sub}>We go and see for ourselves. If it holds up, it goes on the list.</p>
        <AeroButton size="sm" className={styles.done} onClick={onDone}>
          Done
        </AeroButton>
      </div>
    );
  }

  return (
    <form className={styles.panel} onSubmit={submit} noValidate>
      <p className={styles.title}>Found a great place? Share it with us</p>
      <p className={styles.sub}>A link and a couple of words from you. The rest we will figure out ourselves.</p>
      <input
        className={styles.input}
        value={link}
        onChange={(e) => {
          setLink(e.target.value);
          setError('');
        }}
        placeholder="Link to the place"
        inputMode="url"
        aria-label="Link to the place"
        aria-invalid={Boolean(error)}
      />
      <input
        className={styles.input}
        value={words}
        onChange={(e) => setWords(e.target.value)}
        placeholder="Why go, in a few words"
        aria-label="Why go"
      />
      {error && <p className={styles.error}>{error}</p>}
      <AeroButton type="submit" variant="lime" size="sm" className={styles.send} disabled={sending} aria-busy={sending}>
        {sending ? 'Sending…' : 'Send'}
        <MaterialIcon name="arrow_forward" size={15} />
      </AeroButton>
    </form>
  );
}
