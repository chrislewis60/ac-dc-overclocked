import { useEffect, useState, type FormEvent } from 'react';
import { useParams } from 'react-router';
import { z } from 'zod';
import {
  createAdminCollectionItem,
  deleteAdminCollectionItem,
  getAdminCollection,
  updateAdminCollectionItem,
} from '../../api/client.js';

const adminShowSchema = z
  .object({
    id: z.string().uuid(),
    slug: z.string(),
    city: z.string(),
    country: z.string(),
    venue: z.string(),
    startsAt: z.string(),
    doorsAt: z.string(),
    timeZone: z.string(),
    currency: z.enum(['GBP', 'EUR']),
    status: z.enum(['draft', 'published', 'cancelled']),
    presaleAt: z.string().nullable(),
    generalSaleAt: z.string().nullable(),
    ticketTypes: z.array(
      z.object({
        id: z.string().uuid(),
        name: z.string(),
        description: z.string(),
        priceMinor: z.number().int(),
        capacity: z.number().int(),
        maxPerOrder: z.number().int(),
      }),
    ),
  })
  .strict();
const adminAlbumSchema = z
  .object({
    id: z.string().uuid(),
    slug: z.string(),
    title: z.string(),
    releasedOn: z.string(),
    story: z.string(),
    coverImage: z.string(),
    listenUrl: z.string().nullable(),
    sortOrder: z.number().int(),
    published: z.boolean(),
  })
  .strict();

type AdminShow = z.infer<typeof adminShowSchema>;
type AdminAlbum = z.infer<typeof adminAlbumSchema>;
type TicketTypeDraft = {
  id?: string;
  name: string;
  description: string;
  priceMinor: string;
  capacity: string;
  maxPerOrder: string;
};
type ShowDraft = {
  slug: string;
  city: string;
  country: string;
  venue: string;
  startsAt: string;
  doorsAt: string;
  timeZone: string;
  currency: 'GBP' | 'EUR';
  status: 'draft' | 'published' | 'cancelled';
  presaleAt: string;
  generalSaleAt: string;
  ticketTypes: TicketTypeDraft[];
};
type AlbumDraft = {
  slug: string;
  title: string;
  releasedOn: string;
  story: string;
  coverImage: string;
  listenUrl: string;
  sortOrder: string;
  published: boolean;
};

function emptyShow(): ShowDraft {
  return {
    slug: '',
    city: '',
    country: 'GB',
    venue: '',
    startsAt: '',
    doorsAt: '',
    timeZone: 'Europe/London',
    currency: 'GBP',
    status: 'draft',
    presaleAt: '',
    generalSaleAt: '',
    ticketTypes: [],
  };
}

function emptyAlbum(): AlbumDraft {
  return {
    slug: '',
    title: '',
    releasedOn: '',
    story: '',
    coverImage: '',
    listenUrl: '',
    sortOrder: '0',
    published: false,
  };
}

function toDateTimeInput(value: string | null): string {
  if (!value) {
    return '';
  }
  const date = new Date(value);
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 16);
}

function toIsoDateTime(value: string): string | null {
  if (!value) {
    return null;
  }
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) {
    throw new Error('Enter a valid sale opening date and time.');
  }
  return date.toISOString();
}

function showToDraft(show: AdminShow): ShowDraft {
  return {
    slug: show.slug,
    city: show.city,
    country: show.country,
    venue: show.venue,
    startsAt: show.startsAt,
    doorsAt: show.doorsAt,
    timeZone: show.timeZone,
    currency: show.currency,
    status: show.status,
    presaleAt: toDateTimeInput(show.presaleAt),
    generalSaleAt: toDateTimeInput(show.generalSaleAt),
    ticketTypes: show.ticketTypes.map((ticket) => ({
      id: ticket.id,
      name: ticket.name,
      description: ticket.description,
      priceMinor: String(ticket.priceMinor),
      capacity: String(ticket.capacity),
      maxPerOrder: String(ticket.maxPerOrder),
    })),
  };
}

function albumToDraft(album: AdminAlbum): AlbumDraft {
  return {
    slug: album.slug,
    title: album.title,
    releasedOn: album.releasedOn,
    story: album.story,
    coverImage: album.coverImage,
    listenUrl: album.listenUrl ?? '',
    sortOrder: String(album.sortOrder),
    published: album.published,
  };
}

export default function ContentPage() {
  const { collection = '' } = useParams();
  const isShows = collection === 'shows';
  const isAlbums = collection === 'albums';
  const [shows, setShows] = useState<AdminShow[]>([]);
  const [albums, setAlbums] = useState<AdminAlbum[]>([]);
  const [showDraft, setShowDraft] = useState<ShowDraft>(emptyShow);
  const [albumDraft, setAlbumDraft] = useState<AlbumDraft>(emptyAlbum);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function loadItems() {
    setLoading(true);
    setError('');
    try {
      const response = await getAdminCollection(collection);
      if (isShows) {
        setShows(z.array(adminShowSchema).parse(response));
      } else if (isAlbums) {
        setAlbums(z.array(adminAlbumSchema).parse(response));
      } else {
        throw new Error('This content collection is not available yet.');
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load this content.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadItems();
  }, [collection]);

  function resetForm() {
    setEditingId(null);
    setShowDraft(emptyShow());
    setAlbumDraft(emptyAlbum());
    setMessage('');
  }

  async function saveShow(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const value = {
        ...showDraft,
        presaleAt: toIsoDateTime(showDraft.presaleAt),
        generalSaleAt: toIsoDateTime(showDraft.generalSaleAt),
        ticketTypes: showDraft.ticketTypes.map((ticket) => ({
          ...(ticket.id ? { id: ticket.id } : {}),
          name: ticket.name,
          description: ticket.description,
          priceMinor: Number(ticket.priceMinor),
          capacity: Number(ticket.capacity),
          maxPerOrder: Number(ticket.maxPerOrder),
        })),
      };
      if (editingId) {
        await updateAdminCollectionItem(collection, editingId, value);
      } else {
        await createAdminCollectionItem(collection, value);
      }
      resetForm();
      setMessage('Show saved.');
      await loadItems();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save this show.');
    } finally {
      setSaving(false);
    }
  }

  async function saveAlbum(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const value = {
        ...albumDraft,
        listenUrl: albumDraft.listenUrl || null,
        sortOrder: Number(albumDraft.sortOrder),
      };
      if (editingId) {
        await updateAdminCollectionItem(collection, editingId, value);
      } else {
        await createAdminCollectionItem(collection, value);
      }
      resetForm();
      setMessage('Album saved.');
      await loadItems();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save this album.');
    } finally {
      setSaving(false);
    }
  }

  async function removeItem(id: string, title: string) {
    if (!window.confirm(`Delete ${title}? This cannot be undone.`)) {
      return;
    }
    setError('');
    setMessage('');
    try {
      await deleteAdminCollectionItem(collection, id);
      setMessage(`${title} deleted.`);
      await loadItems();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not delete this item.');
    }
  }

  const title = isShows ? 'Shows' : isAlbums ? 'Albums' : 'Content';

  return (
    <main id="admin-main" className="admin-content">
      <p className="eyebrow">Manage the site</p>
      <h1>{title}</h1>
      {error && (
        <p className="admin-error" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="admin-success" role="status">
          {message}
        </p>
      )}
      {loading && <p role="status">Loading {title.toLowerCase()}…</p>}

      {isShows && (
        <div className="admin-content-grid">
          <section className="admin-panel" aria-labelledby="show-form-title">
            <h2 id="show-form-title">{editingId ? 'Edit show' : 'Add a show'}</h2>
            <form onSubmit={saveShow}>
              <div className="admin-field-grid">
                <label>
                  URL slug
                  <input
                    required
                    value={showDraft.slug}
                    onChange={(event) => setShowDraft({ ...showDraft, slug: event.target.value })}
                  />
                </label>
                <label>
                  City
                  <input
                    required
                    value={showDraft.city}
                    onChange={(event) => setShowDraft({ ...showDraft, city: event.target.value })}
                  />
                </label>
                <label>
                  Country code
                  <input
                    required
                    maxLength={2}
                    value={showDraft.country}
                    onChange={(event) =>
                      setShowDraft({ ...showDraft, country: event.target.value })
                    }
                  />
                </label>
                <label>
                  Venue
                  <input
                    required
                    value={showDraft.venue}
                    onChange={(event) => setShowDraft({ ...showDraft, venue: event.target.value })}
                  />
                </label>
                <label>
                  Show starts (venue local time)
                  <input
                    required
                    type="datetime-local"
                    value={showDraft.startsAt}
                    onChange={(event) =>
                      setShowDraft({ ...showDraft, startsAt: event.target.value })
                    }
                  />
                </label>
                <label>
                  Doors open (venue local time)
                  <input
                    required
                    type="datetime-local"
                    value={showDraft.doorsAt}
                    onChange={(event) =>
                      setShowDraft({ ...showDraft, doorsAt: event.target.value })
                    }
                  />
                </label>
                <label>
                  IANA time zone
                  <input
                    required
                    placeholder="Europe/London"
                    value={showDraft.timeZone}
                    onChange={(event) =>
                      setShowDraft({ ...showDraft, timeZone: event.target.value })
                    }
                  />
                </label>
                <label>
                  Currency
                  <select
                    value={showDraft.currency}
                    onChange={(event) =>
                      setShowDraft({ ...showDraft, currency: event.target.value as 'GBP' | 'EUR' })
                    }
                  >
                    <option value="GBP">GBP</option>
                    <option value="EUR">EUR</option>
                  </select>
                </label>
                <label>
                  Publication state
                  <select
                    value={showDraft.status}
                    onChange={(event) =>
                      setShowDraft({
                        ...showDraft,
                        status: event.target.value as ShowDraft['status'],
                      })
                    }
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </label>
                <label>
                  Pre-sale opens (your local time)
                  <input
                    type="datetime-local"
                    value={showDraft.presaleAt}
                    onChange={(event) =>
                      setShowDraft({ ...showDraft, presaleAt: event.target.value })
                    }
                  />
                </label>
                <label>
                  General sale opens (your local time)
                  <input
                    type="datetime-local"
                    value={showDraft.generalSaleAt}
                    onChange={(event) =>
                      setShowDraft({ ...showDraft, generalSaleAt: event.target.value })
                    }
                  />
                </label>
              </div>
              <section className="admin-ticket-types" aria-labelledby="ticket-types-title">
                <h3 id="ticket-types-title">Ticket types</h3>
                {showDraft.ticketTypes.map((ticket, index) => (
                  <fieldset key={ticket.id ?? index} className="admin-ticket-type">
                    <legend>Ticket type {index + 1}</legend>
                    <label>
                      Name
                      <input
                        required
                        value={ticket.name}
                        onChange={(event) =>
                          setShowDraft({
                            ...showDraft,
                            ticketTypes: showDraft.ticketTypes.map((item, itemIndex) =>
                              itemIndex === index ? { ...item, name: event.target.value } : item,
                            ),
                          })
                        }
                      />
                    </label>
                    <label>
                      Description
                      <input
                        value={ticket.description}
                        onChange={(event) =>
                          setShowDraft({
                            ...showDraft,
                            ticketTypes: showDraft.ticketTypes.map((item, itemIndex) =>
                              itemIndex === index
                                ? { ...item, description: event.target.value }
                                : item,
                            ),
                          })
                        }
                      />
                    </label>
                    <label>
                      Price (minor currency units)
                      <input
                        required
                        min="100"
                        type="number"
                        value={ticket.priceMinor}
                        onChange={(event) =>
                          setShowDraft({
                            ...showDraft,
                            ticketTypes: showDraft.ticketTypes.map((item, itemIndex) =>
                              itemIndex === index
                                ? { ...item, priceMinor: event.target.value }
                                : item,
                            ),
                          })
                        }
                      />
                    </label>
                    <label>
                      Capacity
                      <input
                        required
                        min="1"
                        type="number"
                        value={ticket.capacity}
                        onChange={(event) =>
                          setShowDraft({
                            ...showDraft,
                            ticketTypes: showDraft.ticketTypes.map((item, itemIndex) =>
                              itemIndex === index
                                ? { ...item, capacity: event.target.value }
                                : item,
                            ),
                          })
                        }
                      />
                    </label>
                    <label>
                      Maximum per order
                      <input
                        required
                        min="1"
                        max="10"
                        type="number"
                        value={ticket.maxPerOrder}
                        onChange={(event) =>
                          setShowDraft({
                            ...showDraft,
                            ticketTypes: showDraft.ticketTypes.map((item, itemIndex) =>
                              itemIndex === index
                                ? { ...item, maxPerOrder: event.target.value }
                                : item,
                            ),
                          })
                        }
                      />
                    </label>
                    <button
                      className="button button-secondary"
                      type="button"
                      onClick={() =>
                        setShowDraft({
                          ...showDraft,
                          ticketTypes: showDraft.ticketTypes.filter(
                            (_, itemIndex) => itemIndex !== index,
                          ),
                        })
                      }
                    >
                      Remove ticket type {index + 1}
                    </button>
                  </fieldset>
                ))}
                <button
                  className="button button-secondary"
                  type="button"
                  onClick={() =>
                    setShowDraft({
                      ...showDraft,
                      ticketTypes: [
                        ...showDraft.ticketTypes,
                        {
                          name: '',
                          description: '',
                          priceMinor: '3500',
                          capacity: '100',
                          maxPerOrder: '6',
                        },
                      ],
                    })
                  }
                >
                  Add ticket type
                </button>
              </section>
              <div className="admin-form-actions">
                <button className="button" type="submit" disabled={saving}>
                  {saving ? 'Saving…' : 'Save show'}
                </button>
                {editingId && (
                  <button className="button button-secondary" type="button" onClick={resetForm}>
                    Cancel editing
                  </button>
                )}
              </div>
            </form>
          </section>
          <section aria-labelledby="shows-list-title">
            <h2 id="shows-list-title">Saved shows</h2>
            {!loading && shows.length === 0 && <p>No shows yet.</p>}
            <ul className="admin-item-list">
              {shows.map((show) => (
                <li key={show.id}>
                  <div>
                    <h3>
                      {show.city} — {show.venue}
                    </h3>
                    <p>
                      {show.startsAt.replace('T', ' ')} ({show.timeZone}) · {show.status}
                    </p>
                    <p>{show.ticketTypes.length} ticket types</p>
                  </div>
                  <div className="admin-form-actions">
                    <button
                      className="button button-secondary"
                      type="button"
                      onClick={() => {
                        setEditingId(show.id);
                        setShowDraft(showToDraft(show));
                        setMessage('');
                      }}
                    >
                      Edit {show.city} show
                    </button>
                    <button
                      className="button button-secondary"
                      type="button"
                      onClick={() => void removeItem(show.id, `${show.city} show`)}
                    >
                      Delete {show.city} show
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}

      {isAlbums && (
        <div className="admin-content-grid">
          <section className="admin-panel" aria-labelledby="album-form-title">
            <h2 id="album-form-title">{editingId ? 'Edit album' : 'Add an album'}</h2>
            <form onSubmit={saveAlbum}>
              <label>
                URL slug
                <input
                  required
                  value={albumDraft.slug}
                  onChange={(event) => setAlbumDraft({ ...albumDraft, slug: event.target.value })}
                />
              </label>
              <label>
                Album title
                <input
                  required
                  value={albumDraft.title}
                  onChange={(event) => setAlbumDraft({ ...albumDraft, title: event.target.value })}
                />
              </label>
              <label>
                Release date
                <input
                  required
                  type="date"
                  value={albumDraft.releasedOn}
                  onChange={(event) =>
                    setAlbumDraft({ ...albumDraft, releasedOn: event.target.value })
                  }
                />
              </label>
              <label>
                Story
                <textarea
                  rows={4}
                  value={albumDraft.story}
                  onChange={(event) => setAlbumDraft({ ...albumDraft, story: event.target.value })}
                />
              </label>
              <label>
                Cover image path
                <input
                  required
                  placeholder="/images/album-cover.webp"
                  value={albumDraft.coverImage}
                  onChange={(event) =>
                    setAlbumDraft({ ...albumDraft, coverImage: event.target.value })
                  }
                />
              </label>
              <label>
                Listen URL (HTTPS)
                <input
                  type="url"
                  value={albumDraft.listenUrl}
                  onChange={(event) =>
                    setAlbumDraft({ ...albumDraft, listenUrl: event.target.value })
                  }
                />
              </label>
              <label>
                Display order
                <input
                  type="number"
                  min="0"
                  required
                  value={albumDraft.sortOrder}
                  onChange={(event) =>
                    setAlbumDraft({ ...albumDraft, sortOrder: event.target.value })
                  }
                />
              </label>
              <label className="admin-checkbox">
                <input
                  type="checkbox"
                  checked={albumDraft.published}
                  onChange={(event) =>
                    setAlbumDraft({ ...albumDraft, published: event.target.checked })
                  }
                />
                Published on the public site
              </label>
              <div className="admin-form-actions">
                <button className="button" type="submit" disabled={saving}>
                  {saving ? 'Saving…' : 'Save album'}
                </button>
                {editingId && (
                  <button className="button button-secondary" type="button" onClick={resetForm}>
                    Cancel editing
                  </button>
                )}
              </div>
            </form>
          </section>
          <section aria-labelledby="albums-list-title">
            <h2 id="albums-list-title">Saved albums</h2>
            {!loading && albums.length === 0 && <p>No albums yet.</p>}
            <ul className="admin-item-list">
              {albums.map((album) => (
                <li key={album.id}>
                  <div>
                    <h3>{album.title}</h3>
                    <p>
                      {album.releasedOn} · {album.published ? 'Published' : 'Draft'}
                    </p>
                  </div>
                  <div className="admin-form-actions">
                    <button
                      className="button button-secondary"
                      type="button"
                      onClick={() => {
                        setEditingId(album.id);
                        setAlbumDraft(albumToDraft(album));
                        setMessage('');
                      }}
                    >
                      Edit {album.title}
                    </button>
                    <button
                      className="button button-secondary"
                      type="button"
                      onClick={() => void removeItem(album.id, album.title)}
                    >
                      Delete {album.title}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </main>
  );
}
