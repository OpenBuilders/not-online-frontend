import { useState, type FormEvent } from 'react';
import { suggestSpot } from '@/api/radar';
import { AeroButton } from '@/components/shared/AeroButton';
import { MaterialIcon } from '@/components/shared/MaterialIcon';
import { SPOT_TYPES, type SpotType } from '@/data/spots';
import styles from './ShareSpotForm.module.css';

type Field = 'link' | 'type' | 'city' | 'country' | 'author';

/**
 * "Found a great place? Share it with us." A link, its kind and where it is
 * make a useful first pass; a short note adds the detail only a visitor has.
 * Where a tip goes is suggestSpot's business (@/api/radar): it is sent to the
 * server.
 */
export function ShareSpotForm({ onDone }: { onDone: () => void }) {
  const [link, setLink] = useState('');
  const [words, setWords] = useState('');
  const [type, setType] = useState<SpotType | ''>('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [author, setAuthor] = useState('');
  const [error, setError] = useState('');
  const [invalidField, setInvalidField] = useState<Field | null>(null);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  function invalidate(field: Field, message: string) {
    setInvalidField(field);
    setError(message);
  }

  function clearError(field?: Field) {
    if (invalidField === null || (field && invalidField === field)) {
      setInvalidField(null);
      setError('');
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (sending) return;
    if (!link.trim()) {
      invalidate('link', 'Paste a link to the place: Google Maps, its site or its Instagram.');
      return;
    }
    if (!type) {
      invalidate('type', 'Choose the kind of place.');
      return;
    }
    if (!city.trim()) {
      invalidate('city', 'Add the city where it is.');
      return;
    }
    if (!country.trim()) {
      invalidate('country', 'Add the country where it is.');
      return;
    }
    if (!author.trim()) {
      invalidate('author', 'Add the name to show with this recommendation.');
      return;
    }
    setSending(true);
    try {
      await suggestSpot({
        link: link.trim(),
        words: words.trim(),
        type,
        city: city.trim(),
        country: country.trim(),
        author: author.trim(),
      });
      setSent(true);
    } catch {
      setInvalidField(null);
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
      <p className={styles.sub}>Tell us what it is and where it is. We will take it from there.</p>
      <input
        className={styles.input}
        value={link}
        onChange={(e) => {
          setLink(e.target.value);
          clearError('link');
        }}
        placeholder="Link to the place"
        inputMode="url"
        aria-label="Link to the place"
        aria-invalid={invalidField === 'link'}
      />
      <select
        className={`${styles.input} ${styles.select}`}
        value={type}
        onChange={(e) => {
          setType(e.target.value as SpotType);
          clearError('type');
        }}
        aria-label="Type of place"
        aria-invalid={invalidField === 'type'}
      >
        <option value="" disabled>Type of place</option>
        {Object.entries(SPOT_TYPES).map(([value, details]) => (
          <option key={value} value={value}>{details.label}</option>
        ))}
      </select>
      <input
        className={styles.input}
        value={city}
        onChange={(e) => {
          setCity(e.target.value);
          clearError('city');
        }}
        placeholder="City"
        autoComplete="address-level2"
        aria-label="City"
        aria-invalid={invalidField === 'city'}
      />
      <input
        className={styles.input}
        value={country}
        onChange={(e) => {
          setCountry(e.target.value);
          clearError('country');
        }}
        placeholder="Country"
        autoComplete="country-name"
        aria-label="Country"
        aria-invalid={invalidField === 'country'}
      />
      <input
        className={styles.input}
        value={author}
        onChange={(e) => {
          setAuthor(e.target.value);
          clearError('author');
        }}
        placeholder="Name or @username"
        aria-label="Name to show with this recommendation"
        aria-invalid={invalidField === 'author'}
      />
      <input
        className={styles.input}
        value={words}
        onChange={(e) => {
          setWords(e.target.value);
          clearError();
        }}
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
