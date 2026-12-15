import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import {
  ADMIN_SPOTS_QUERY_KEY,
  ADMIN_USERS_QUERY_KEY,
  addUser,
  deleteSpotSuggestion,
  isAdministratorEmail,
  listSpotSuggestions,
  listUsers,
  publishSpotSuggestion,
  removeUser,
  type AdminSpotSuggestion,
  type PublishSpotInput,
} from '@/api/admin';
import { MaterialIcon } from '@/components/shared/MaterialIcon';
import { SPOT_TYPES, type SpotType } from '@/data/spots';
import { useAppState } from '@/state/AppStateContext';
import styles from './AdminWindow.module.css';

type Tab = 'users' | 'spots';

/** Private review and database-access manager, available only to configured admins. */
export function AdminWindow() {
  const { state } = useAppState();
  const [tab, setTab] = useState<Tab>('users');
  const isAdmin = isAdministratorEmail(state.email);

  // The server still makes the authoritative access decision. This only
  // hides the local window quickly if the current session changes.
  if (!isAdmin) return <></>;

  return (
    <main className={styles.window}>
      <div className={styles.card}>
        <div className={styles.tabs} role="tablist" aria-label="Admin sections">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'users'}
            className={tab === 'users' ? styles.activeTab : undefined}
            onClick={() => setTab('users')}
          >
            Users
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'spots'}
            className={tab === 'spots' ? styles.activeTab : undefined}
            onClick={() => setTab('spots')}
          >
            Spots
          </button>
        </div>

        {tab === 'users' ? <UsersPanel /> : <SpotsPanel />}
      </div>
    </main>
  );
}

function UsersPanel() {
  const [email, setEmail] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [addedEmail, setAddedEmail] = useState<string | null>(null);
  const [removedEmail, setRemovedEmail] = useState<string | null>(null);
  const [removingEmail, setRemovingEmail] = useState<string | null>(null);
  const usersQuery = useQuery({ queryKey: ADMIN_USERS_QUERY_KEY, queryFn: listUsers });
  const users = usersQuery.data ?? [];
  const usersError = usersQuery.error instanceof Error ? usersQuery.error.message : 'Could not load users.';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    setSaving(true);
    setError(null);
    setAddedEmail(null);
    setRemovedEmail(null);
    try {
      const added = await addUser(email);
      setAddedEmail(added.email);
      void usersQuery.refetch();
      setEmail('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not add user.');
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove(user: (typeof users)[number]) {
    if (user.isAdministrator || removingEmail) return;

    setRemovingEmail(user.email);
    setError(null);
    setAddedEmail(null);
    setRemovedEmail(null);
    try {
      await removeUser(user.email);
      void usersQuery.refetch();
      setRemovedEmail(user.email);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not remove user.');
    } finally {
      setRemovingEmail(null);
    }
  }

  return (
    <section className={styles.panel} aria-labelledby="admin-users-heading">
      <form className={styles.form} onSubmit={(event) => void handleSubmit(event)}>
        <label htmlFor="admin-user-email">Email</label>
        <div className={styles.actionRow}>
          <input
            id="admin-user-email"
            type="email"
            autoComplete="email"
            autoFocus
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="user@example.com"
            required
            disabled={saving}
          />
          <button type="submit" disabled={saving || !email.trim()}>
            <MaterialIcon name={saving ? 'progress_activity' : 'person_add'} size={17} />
            {saving ? 'Adding…' : 'Add user'}
          </button>
        </div>
      </form>

      <Feedback
        error={error}
        success={addedEmail ? `Access granted to ${addedEmail}.` : removedEmail ? `Access removed from ${removedEmail}.` : null}
      />

      <section className={styles.userSection} aria-labelledby="database-users-heading">
        <div className={styles.sectionHeading}>
          <h3 id="database-users-heading">Users with database access</h3>
          <RefreshButton busy={usersQuery.isFetching} onClick={() => void usersQuery.refetch()} label="Refresh users" />
        </div>

        {usersQuery.isLoading ? (
          <p className={styles.listMessage}>Loading users…</p>
        ) : usersQuery.isError ? (
          <p className={styles.listError}>{usersError}</p>
        ) : users.length === 0 ? (
          <p className={styles.listMessage}>No users have database access yet.</p>
        ) : (
          <ul className={styles.userList}>
            {users.map((user) => (
              <li key={user.email} className={styles.userRow}>
                <span className={styles.userEmail} title={user.email}>{user.email}</span>
                {user.isAdministrator ? (
                  <span className={styles.adminBadge}>Admin</span>
                ) : (
                  <button
                    type="button"
                    className={styles.removeButton}
                    onClick={() => void handleRemove(user)}
                    disabled={removingEmail !== null}
                    aria-label={`Remove access for ${user.email}`}
                    title="Remove database access"
                  >
                    <MaterialIcon name={removingEmail === user.email ? 'progress_activity' : 'person_remove'} size={17} />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}

function SpotsPanel() {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [published, setPublished] = useState<string | null>(null);
  const suggestionsQuery = useQuery({
    queryKey: ADMIN_SPOTS_QUERY_KEY,
    queryFn: listSpotSuggestions,
  });
  const suggestions = suggestionsQuery.data ?? [];
  const suggestionsError = suggestionsQuery.error instanceof Error
    ? suggestionsQuery.error.message
    : 'Could not load suggested spots.';

  async function handleDelete(suggestion: AdminSpotSuggestion) {
    if (deletingId) return;
    setDeletingId(suggestion.id);
    setError(null);
    setPublished(null);
    try {
      await deleteSpotSuggestion(suggestion.id);
      if (editingId === suggestion.id) setEditingId(null);
      await suggestionsQuery.refetch();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not delete the suggestion.');
    } finally {
      setDeletingId(null);
    }
  }

  async function handlePublish(suggestion: AdminSpotSuggestion, input: PublishSpotInput) {
    setError(null);
    setPublished(null);
    try {
      await publishSpotSuggestion(suggestion.id, input);
      setEditingId(null);
      setPublished(`${input.name} is now published.`);
      await Promise.all([
        suggestionsQuery.refetch(),
        queryClient.invalidateQueries({ queryKey: ['radar'] }),
      ]);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not publish the spot.');
    }
  }

  return (
    <section className={styles.panel} aria-labelledby="admin-spots-heading">
      <div className={styles.sectionHeading}>
        <RefreshButton busy={suggestionsQuery.isFetching} onClick={() => void suggestionsQuery.refetch()} label="Refresh suggestions" />
      </div>

      <Feedback error={error} success={published} />

      {suggestionsQuery.isLoading ? (
        <p className={styles.listMessage}>Loading suggestions…</p>
      ) : suggestionsQuery.isError ? (
        <p className={styles.listError}>{suggestionsError}</p>
      ) : suggestions.length === 0 ? (
        <p className={styles.listMessage}>No places are waiting for review.</p>
      ) : (
        <ul className={styles.spotList}>
          {suggestions.map((suggestion) => (
            <li key={suggestion.id} className={styles.spotRow}>
              <div className={styles.spotInfo}>
                <a className={styles.spotLink} href={suggestion.link} target="_blank" rel="noreferrer">
                  {suggestion.link}
                </a>
                <p className={styles.spotWords}>
                  {SPOT_TYPES[suggestion.type].label} · {suggestion.city}, {suggestion.country}
                </p>
                <p className={styles.spotWords}>by {suggestion.author}</p>
                {suggestion.words && <p className={styles.spotWords}>{suggestion.words}</p>}
                <p className={styles.submissionMeta}>
                  {suggestion.submittedBy} · {formatDate(suggestion.createdAt)}
                </p>
              </div>
              <div className={styles.spotActions}>
                <button
                  type="button"
                  className={styles.publishButton}
                  onClick={() => setEditingId(editingId === suggestion.id ? null : suggestion.id)}
                  disabled={deletingId !== null}
                >
                  <MaterialIcon name="publish" size={16} />
                  Publish
                </button>
                <button
                  type="button"
                  className={styles.deleteButton}
                  onClick={() => void handleDelete(suggestion)}
                  disabled={deletingId !== null}
                >
                  <MaterialIcon name={deletingId === suggestion.id ? 'progress_activity' : 'delete'} size={16} />
                  Delete
                </button>
              </div>
              {editingId === suggestion.id && (
                <PublishForm
                  key={suggestion.id}
                  suggestion={suggestion}
                  onCancel={() => setEditingId(null)}
                  onPublish={(input) => handlePublish(suggestion, input)}
                />
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function PublishForm({
  suggestion,
  onCancel,
  onPublish,
}: {
  suggestion: AdminSpotSuggestion;
  onCancel: () => void;
  onPublish: (input: PublishSpotInput) => Promise<void>;
}) {
  const [name, setName] = useState('');
  const [type, setType] = useState<SpotType>(suggestion.type);
  const [city, setCity] = useState(suggestion.city);
  const [country, setCountry] = useState(suggestion.country);
  const [author, setAuthor] = useState(suggestion.author);
  const [quote, setQuote] = useState(suggestion.words);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      await onPublish({
        name,
        type,
        city,
        country,
        author,
        quote,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className={styles.publishForm} onSubmit={(event) => void handleSubmit(event)}>
      <h3>Publish spot</h3>
      <p>Complete the Radar details, then the suggestion will be removed from this queue.</p>
      <div className={styles.publishGrid}>
        <label className={styles.publishWide}>
          Name
          <input value={name} onChange={(event) => setName(event.target.value)} required disabled={saving} />
        </label>
        <label>
          Type
          <select value={type} onChange={(event) => setType(event.target.value as SpotType)} disabled={saving}>
            {Object.entries(SPOT_TYPES).map(([value, details]) => (
              <option key={value} value={value}>{details.label}</option>
            ))}
          </select>
        </label>
        <label>
          City
          <input value={city} onChange={(event) => setCity(event.target.value)} required disabled={saving} />
        </label>
        <label>
          Country
          <input value={country} onChange={(event) => setCountry(event.target.value)} required disabled={saving} />
        </label>
        <label>
          Recommended by
          <input value={author} onChange={(event) => setAuthor(event.target.value)} required disabled={saving} />
        </label>
        <label className={styles.publishWide}>
          Note <span>(optional)</span>
          <textarea value={quote} onChange={(event) => setQuote(event.target.value)} disabled={saving} rows={3} />
        </label>
      </div>
      <div className={styles.publishActions}>
        <button type="button" className={styles.cancelButton} onClick={onCancel} disabled={saving}>Cancel</button>
        <button type="submit" className={styles.publishButton} disabled={saving}>
          <MaterialIcon name={saving ? 'progress_activity' : 'publish'} size={16} />
          {saving ? 'Publishing…' : 'Publish spot'}
        </button>
      </div>
    </form>
  );
}

function RefreshButton({ busy, label, onClick }: { busy: boolean; label: string; onClick: () => void }) {
  return (
    <button type="button" className={styles.refreshButton} onClick={onClick} disabled={busy} aria-label={label} title={label}>
      <MaterialIcon name="refresh" size={17} />
    </button>
  );
}

function Feedback({ error, success }: { error: string | null; success: string | null }) {
  if (!error && !success) return null;
  return (
    <div className={styles.feedback} aria-live="polite">
      {success && <p className={styles.success}><MaterialIcon name="check_circle" size={17} />{success}</p>}
      {error && <p className={styles.error}><MaterialIcon name="error" size={17} />{error}</p>}
    </div>
  );
}

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.valueOf())
    ? value
    : new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(date);
}
