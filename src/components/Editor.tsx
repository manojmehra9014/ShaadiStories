import { useState } from 'react';
import { Plus, Trash2, Save, Eye, Globe, ArrowLeft, RotateCcw, Music2 } from 'lucide-react';
import type { EventItem, Invitation } from '../types';
import InvitationPreview from './InvitationPreview';
import { parseYouTubeVideoId } from '../lib/youtube';
import YouTubeTrimmer from './YouTubeTrimmer';
import { uid, saveInvitation } from '../lib/data';
import { supabase } from '../lib/supabase';

function makeSlug(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').replace(/-{2,}/g, '-');
}

const designPalettes: Record<string, { theme: string; accent: string }> = {
  rajwada: { theme: '#fdf3e4', accent: '#8e2f43' },
  royal: { theme: '#f8eee8', accent: '#8c3948' },
  blush: { theme: '#fff5ef', accent: '#bd796d' },
  minimal: { theme: '#f5f0e8', accent: '#6e6a58' },
  marigold: { theme: '#fff9e9', accent: '#a66c20' },
  palace: { theme: '#fbf0e5', accent: '#a66b45' },
  sacred: { theme: '#f8eee4', accent: '#963f36' },
  garden: { theme: '#f3f2e8', accent: '#687653' },
  elephant: { theme: '#f8e9e4', accent: '#a64f55' },
  'sacred-union': { theme: '#fffaf2', accent: '#8e2638' },
};

export default function Editor({ initial, onBack, onSaved }: {
  initial: Invitation;
  onBack: () => void;
  onSaved: (invitation: Invitation) => void;
}) {
  const [i, setI] = useState<Invitation>({ ...initial, music_start_seconds: initial.music_start_seconds ?? 0, music_end_seconds: initial.music_end_seconds ?? 60 });
  const [tab, setTab] = useState<'details' | 'events' | 'style'>('details');
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [previewWidth, setPreviewWidth] = useState(360);
  const [previewRevision, setPreviewRevision] = useState(0);
  const songId = parseYouTubeVideoId(i.music_url);
  const patch = (p: Partial<Invitation>) => setI(v => ({ ...v, ...p }));
  const patchEvent = (id: string, p: Partial<EventItem>) =>
    setI(v => ({ ...v, events: v.events.map(event => event.id === id ? { ...event, ...p } : event) }));

  async function save(publish = false) {
    const first = i.couple_one.trim();
    const second = i.couple_two.trim();
    if (!first || !second) {
      setMsg('Please enter both partners’ names before saving.');
      setTab('details');
      return;
    }
    if (i.cover_image && !/^https:\/\/\S+$/i.test(i.cover_image)) { setMsg('Cover photo link must start with https://'); setTab('details'); return; }
    if (i.music_url && !parseYouTubeVideoId(i.music_url)) { setMsg('Please paste a valid YouTube video link.'); setTab('style'); return; }
    if (publish && !i.wedding_date) {
      setMsg('Add your wedding date before publishing.');
      setTab('details');
      return;
    }
    if (i.events.some(event => !event.title.trim())) {
      setMsg('Every event needs a name. Update or remove the empty event.');
      setTab('events');
      return;
    }
    const typedSlug = makeSlug(i.slug);
    const generatedSlug = makeSlug(`${first}-weds-${second}`);
    const slug = typedSlug || `${generatedSlug || 'our-celebration'}-${uid().slice(0, 6)}`;
    setSaving(true);
    setMsg('');
    try {
      const next: Invitation = {
        ...i,
        couple_one: first,
        couple_two: second,
        slug,
        events: i.events.map(event => ({ ...event, title: event.title.trim() })),
        published: publish || i.published,
      };
      await saveInvitation(next);
      setI(next);
      onSaved(next);
      setMsg(publish ? 'Your invitation is published!' : 'Draft saved successfully.');
    } catch (error) {
      const failure = error as { message?: string; details?: string; hint?: string; code?: string };
      const message = typeof failure?.message === 'string' ? failure.message : error instanceof Error ? error.message : String(error || 'Unknown save error');
      const diagnostic = [message, failure?.details, failure?.hint].filter(Boolean).join(' · ');
      if (failure?.code === '23505' || /duplicate key|unique constraint/i.test(diagnostic)) {
        setMsg(/slug/i.test(diagnostic) ? 'This invitation link is already taken. Change the public slug and try again.' : 'This invitation already exists. Refresh your invitations and try again.');
      } else if (failure?.code === '42501' || /row-level security|permission denied/i.test(diagnostic)) {
        setMsg('You do not have permission to save this invitation. Please sign out and sign in again, then retry.');
      } else if (/JWT|token.*expired|session.*missing/i.test(diagnostic)) {
        setMsg('Your session may have expired. Sign in again, then save your invitation.');
      } else {
        setMsg(`Save failed${failure?.code ? ` (${failure.code})` : ''}: ${diagnostic || 'Unknown database error'}`);
      }
    } finally {
      setSaving(false);
    }
  }

  return <div className="editor-shell">
    <header className="editor-header">
      <button className="icon-btn" onClick={onBack} aria-label="Back to invitations"><ArrowLeft size={18}/></button>
      <div className="editor-heading"><b>Invitation editor</b><small>Live preview updates as you edit</small></div>
      <div className="editor-actions">
        <button className="secondary-btn" onClick={() => setPreview(v => !v)} aria-pressed={preview}><Eye size={16}/>{preview ? 'Edit' : 'Preview'}</button>
        <button className="primary-btn" disabled={saving} onClick={() => void save(false)}><Save size={16}/>{saving ? 'Saving…' : 'Save draft'}</button>
        <button className="publish-btn" disabled={saving} onClick={() => void save(true)}><Globe size={16}/>{saving ? 'Saving…' : 'Publish'}</button>
      </div>
    </header>
    <div className={`editor-body ${preview ? 'preview-mode' : ''}`}>
      <section className="editor-panel">
        <div className="editor-tabs">
          <button className={tab === 'details' ? 'active' : ''} onClick={() => setTab('details')}>Details</button>
          <button className={tab === 'events' ? 'active' : ''} onClick={() => setTab('events')}>Events</button>
          <button className={tab === 'style' ? 'active' : ''} onClick={() => setTab('style')}>Style</button>
        </div>
        {tab === 'details' && <div className="form-stack">
          <h2>Your celebration</h2><p className="muted">Make this invitation yours.</p>
          <label>Partner one<input required maxLength={80} value={i.couple_one} onChange={e => patch({ couple_one: e.target.value })}/></label>
          <label>Partner two<input required maxLength={80} value={i.couple_two} onChange={e => patch({ couple_two: e.target.value })}/></label>
          <label>Family line<input maxLength={180} value={i.family_line} onChange={e => patch({ family_line: e.target.value })}/></label>
          <label>Welcome message<textarea rows={2} maxLength={500} value={i.intro} onChange={e => patch({ intro: e.target.value })}/></label>
          <label>Wedding date<input type="date" value={i.wedding_date || ''} onChange={e => patch({ wedding_date: e.target.value })}/></label>
          <label>Main venue<input maxLength={160} value={i.venue} onChange={e => patch({ venue: e.target.value })}/></label>
          <label>Address / city<input maxLength={240} value={i.address} onChange={e => patch({ address: e.target.value })}/></label>
          <label>Our story<textarea rows={3} maxLength={1200} value={i.story} onChange={e => patch({ story: e.target.value })}/></label>
          <label>Cover photo link<input type="url" inputMode="url" maxLength={600} value={i.cover_image} placeholder="https://… (leave empty for the template photo)" onChange={e => patch({ cover_image: e.target.value.trim() })}/></label>
          <label>Wedding hashtag<input maxLength={80} value={i.hashtag} onChange={e => patch({ hashtag: e.target.value })}/></label>
          <label>Public invitation slug<input maxLength={90} value={i.slug} onChange={e => patch({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-') })} placeholder="partner-one-weds-partner-two"/></label>
          <small className="muted">Your public link will use this slug. Leave it blank to generate a unique one.</small>
        </div>}
        {tab === 'events' && <div className="form-stack">
          <div className="section-heading"><div><h2>Wedding events</h2><p className="muted">Add every celebration to your invitation.</p></div>
            <button className="small-add" onClick={() => patch({ events: [...i.events, { id: uid(), title: '', date: i.wedding_date, time: '6:00 PM', venue: '', address: '' }] })}><Plus size={15}/> Add</button>
          </div>
          {i.events.map((event, index) => <div className="event-edit" key={event.id}>
            <div className="event-edit-head"><b>Event {index + 1}</b><button className="icon-btn danger" aria-label={`Remove event ${index + 1}`} onClick={() => patch({ events: i.events.filter(x => x.id !== event.id) })}><Trash2 size={15}/></button></div>
            <label>Event name<input required maxLength={100} value={event.title} onChange={e => patchEvent(event.id, { title: e.target.value })}/></label>
            <label>Date<input type="date" value={event.date || ''} onChange={e => patchEvent(event.id, { date: e.target.value })}/></label>
            <label>Time<input maxLength={50} value={event.time} onChange={e => patchEvent(event.id, { time: e.target.value })}/></label>
            <label>Venue<input maxLength={160} value={event.venue} onChange={e => patchEvent(event.id, { venue: e.target.value })}/></label>
            <label>Address<input maxLength={240} value={event.address} onChange={e => patchEvent(event.id, { address: e.target.value })}/></label>
          </div>)}
        </div>}
        {tab === 'style' && <div className="form-stack">
          <h2>Make it beautiful</h2><p className="muted">Choose a visual direction for your celebration, with a photographic cover and coordinated paper and accent colours.</p><div className="cover-style-note"><span aria-hidden="true">✦</span><div><b>Photographic invitation covers</b><small>Choose a theme, then personalise the names, colours and celebration details. Keep text clear against the cover photography.</small></div></div>
          <label>Template<select value={i.template} onChange={e => { const template = e.target.value; patch({ template, ...(designPalettes[template] || {}) }); }}>
            <option value="rajwada">Rajwada · Photo collage story</option><option value="royal">The Royal Heirloom · Wine & gold</option><option value="blush">Blush Garden · Botanical florals</option><option value="minimal">Modern Minimal · Editorial lines</option><option value="marigold">Marigold Mehfil · Festive toran</option><option value="palace">The Palace Procession · Palace garden</option><option value="sacred">Sacred Vows · Temple heritage</option><option value="garden">Secret Garden · Botanical</option><option value="elephant">Royal Baraat · Procession</option><option value="sacred-union">Sacred Union · Divine blue & crimson</option>
          </select></label>
          <label>Paper color<div className="color-row"><input type="color" value={i.theme} onChange={e => patch({ theme: e.target.value })}/><span>{i.theme}</span></div></label>
          <label>Accent color<div className="color-row"><input type="color" value={i.accent} onChange={e => patch({ accent: e.target.value })}/><span>{i.accent}</span></div></label>
          <div className="youtube-music-editor">
            <div className="youtube-music-heading"><Music2 size={19}/><div><b>YouTube song</b><small>Only the sound plays on your invitation, starting when a guest taps to open it.</small></div></div>
            <label>YouTube video link<input type="url" inputMode="url" value={i.music_url} placeholder="https://youtu.be/…" onChange={e => {
              const url = e.target.value;
              if (parseYouTubeVideoId(url) !== parseYouTubeVideoId(i.music_url)) patch({ music_url: url, music_source: 'youtube', music_start_seconds: 0, music_end_seconds: 0 });
              else patch({ music_url: url });
            }}/></label>
            {i.music_url && (songId
              ? <YouTubeTrimmer key={songId} videoId={songId} start={i.music_start_seconds} end={i.music_end_seconds} onChange={(start, end) => patch({ music_start_seconds: start, music_end_seconds: end })}/>
              : <span className="youtube-url-status invalid" role="status">This is not a YouTube video link.</span>)}
            {i.music_url && <button type="button" className="youtube-clear" onClick={() => patch({ music_url: '', music_start_seconds: 0, music_end_seconds: 0 })}>Remove song</button>}
          </div><div className="template-swatches">
            <button type="button" onClick={() => patch({ theme: '#f8eee8', accent: '#8c3948', template: 'royal' })}><i style={{ background: '#f8eee8' }}/><i style={{ background: '#8c3948' }}/>Royal rose</button>
            <button type="button" onClick={() => patch({ theme: '#fff5ef', accent: '#bd796d', template: 'blush' })}><i style={{ background: '#fff5ef' }}/><i style={{ background: '#bd796d' }}/>Blush</button>
            <button type="button" onClick={() => patch({ theme: '#f5f0e8', accent: '#6e6a58', template: 'minimal' })}><i style={{ background: '#f5f0e8' }}/><i style={{ background: '#6e6a58' }}/>Minimal</button>
            <button type="button" onClick={() => patch({ theme: '#fff9e9', accent: '#a66c20', template: 'marigold' })}><i style={{ background: '#fff9e9' }}/><i style={{ background: '#a66c20' }}/>Marigold</button>
          </div>
        </div>}
        {msg && <p className="status-note" role="status">{msg}</p>}
      </section>
      <section className="preview-stage">
        <div className="preview-toolbar">
          <span><Eye size={15}/> Live preview</span>
          <div className="preview-controls" role="group" aria-label="Preview size">
            <button type="button" className={previewWidth === 320 ? 'active' : ''} aria-pressed={previewWidth === 320} onClick={() => setPreviewWidth(320)}>Small</button>
            <button type="button" className={previewWidth === 360 ? 'active' : ''} aria-pressed={previewWidth === 360} onClick={() => setPreviewWidth(360)}>Default</button>
            <button type="button" className={previewWidth === 400 ? 'active' : ''} aria-pressed={previewWidth === 400} onClick={() => setPreviewWidth(400)}>Large</button>
            <button type="button" className="preview-reset" onClick={() => setPreviewRevision(v => v + 1)} aria-label="Restart invitation preview"><RotateCcw size={14}/></button>
          </div>
        </div>
        <div className="phone-frame" style={{maxWidth: previewWidth}}><InvitationPreview key={i.id + '-' + previewRevision} invitation={i} compact/></div>
      </section>
    </div>
  </div>;
}
