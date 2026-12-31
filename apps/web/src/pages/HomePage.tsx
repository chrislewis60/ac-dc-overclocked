import { useCallback, useEffect, useState } from 'react';
import type { SiteContent } from '@overclocked/shared';
import { getSiteContent } from '../api/client.js';
import { SignUpForm } from '../components/SignUpForm.js';

const heroImage =
  '/images/chrislewis60_photo_of_a_rock_band_for_the_cover_image_of_a_ma_672a9d73-f36d-4b6e-bf97-a930c187b375_3-1440.webp';
const liveImage =
  '/images/chrislewis60_guitar_based_modern_rock_band_on_stage_at_massiv_68d98746-8ed1-4d41-847b-8c7856968e2b_1-1440.webp';

function currentCampaign() {
  const parameters = new URLSearchParams(window.location.search);
  const source = parameters.get('source')?.slice(0, 50);
  const referralCode = parameters.get('ref')?.slice(0, 20);
  return {
    ...(source ? { source } : {}),
    ...(referralCode ? { referralCode } : {}),
  };
}

export function HomePage() {
  const [content, setContent] = useState<SiteContent>();
  const [loadError, setLoadError] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadContent = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    setContent(undefined);
    try {
      setContent(await getSiteContent());
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadContent();
  }, [loadContent]);

  return (
    <main id="main" tabIndex={-1}>
      <section className="hero" aria-labelledby="hero-title">
        <img
          className="hero-image"
          src={heroImage}
          alt="The four members of Overclocked together in a black-and-white portrait"
          fetchPriority="high"
        />
        <div className="hero-content">
          <h1 id="hero-title">Overclocked</h1>
          <p>Modern rock. Four people. No backing tracks.</p>
          <p className="sample-notice">
            Sample band bio, tour dates and album details are shown for design review.
          </p>
          <div className="hero-actions">
            <a className="button" href="#tour">
              Tour dates
            </a>
            <a className="button" href="#albums">
              Listen
            </a>
          </div>
        </div>
      </section>

      <section className="section invert" id="tour" aria-labelledby="tour-title">
        <h2 id="tour-title">Tour dates</h2>
        {loading && <p role="status">Loading tour dates…</p>}
        {loadError && (
          <div role="alert">
            <p>Tour dates are unavailable right now.</p>
            <button className="button" type="button" onClick={() => void loadContent()}>
              Try again
            </button>
          </div>
        )}
        {!loading && !loadError && content?.shows.length === 0 && (
          <p className="empty-state" role="status">
            Tour details are being prepared. Join the mailing list for updates.
          </p>
        )}
        {content && content.shows.length > 0 && (
          <ul className="tour-list">
            {content.shows.map((show) => {
              const lowStockCount = show.ticketTypes.reduce(
                (total, ticket) => total + (ticket.availability === 'low' ? (ticket.left ?? 0) : 0),
                0,
              );
              return (
                <li key={show.slug}>
                  <time className="tour-date">{show.startsAt}</time>
                  <div>
                    <strong>
                      {show.city}, {show.country}
                    </strong>
                    <div>{show.venue}</div>
                    <small>{show.timeZone}</small>
                    <div className="show-availability">
                      {lowStockCount > 0 && <span>Only {lowStockCount} left</span>}
                    </div>
                  </div>
                  {show.saleState === 'on_sale' ? (
                    <a className="button" href={`/shows/${encodeURIComponent(show.slug)}`}>
                      Get tickets
                    </a>
                  ) : (
                    <span>{show.saleState.replaceAll('_', ' ')}</span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <img
        className="live-image"
        src={liveImage}
        alt="Overclocked performing live beneath stage lights and smoke"
        loading="lazy"
      />

      <section className="section band-story" id="band" aria-labelledby="band-title">
        <div>
          <h2 id="band-title">The band</h2>
          <p>
            Overclocked is a four-piece modern rock band built around electric guitars, a live
            rhythm section and songs made to hit harder on stage.
          </p>
        </div>
        <p>Four players. One room. Nothing between the amps and the crowd.</p>
      </section>

      <section className="section" id="albums" aria-labelledby="albums-title">
        <h2 id="albums-title">Albums</h2>
        {loading && <p role="status">Loading albums…</p>}
        {loadError && (
          <p className="empty-state">Album details will return when the site reconnects.</p>
        )}
        {!loading && !loadError && content?.albums.length === 0 && (
          <p className="empty-state" role="status">
            Album details are being prepared.
          </p>
        )}
        {content && content.albums.length > 0 && (
          <div className="album-grid">
            {content.albums.map((album) => (
              <article className="album" key={album.slug}>
                <img src={album.coverImage} alt={`${album.title} album cover`} loading="lazy" />
                <h3>{album.title}</h3>
                <p>{album.story}</p>
                <p>Released {album.releasedOn}</p>
                {album.listenUrl && (
                  <a href={album.listenUrl} target="_blank" rel="noreferrer">
                    Listen to {album.title}
                  </a>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="section invert" id="mailing-list" aria-labelledby="mailing-list-title">
        <h2 id="mailing-list-title">Get the signal</h2>
        <p>New music, show announcements and ticket pre-sale access. No noise.</p>
        <SignUpForm {...currentCampaign()} />
      </section>
    </main>
  );
}
