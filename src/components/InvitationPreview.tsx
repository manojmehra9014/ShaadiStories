import type { Invitation } from '../types';
import type { CSSProperties } from 'react';
import { useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { Heart, Flower2, Sparkles, CalendarPlus, MapPin, Pause, Play, Copy, Check, ChevronDown } from 'lucide-react';
import Countdown from './Countdown';
import ThreeDecor from './ThreeDecor';
import UnionScene from './UnionScene';
import RajwadaInvitation from './RajwadaInvitation';
import YouTubeAudio, { type YouTubeAudioHandle } from './YouTubeAudio';
import { parseYouTubeVideoId } from '../lib/youtube';

type Props = { invitation: Invitation; compact?: boolean; onRSVP?: () => void };

const coverPhotos: Record<string, string> = {
  rajwada: 'https://images.unsplash.com/photo-1649878920043-785e8410536d?auto=format&fit=crop&w=1200&q=85',
  royal: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1200&q=85',
  blush: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85',
  minimal: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=85',
  marigold: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=85',
  palace: 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?auto=format&fit=crop&w=1200&q=85',
  sacred: 'https://images.unsplash.com/photo-1597157639073-69284dc0fdaf?auto=format&fit=crop&w=1200&q=85',
  garden: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85',
  elephant: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1200&q=85',
  'sacred-union': 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85',
};

const initial = (name: string) => name.trim().charAt(0).toUpperCase()

const dateLabel = (value: string, options: Intl.DateTimeFormatOptions, fallback: string) =>
  value ? new Date(`${value}T12:00:00`).toLocaleDateString('en-IN', options) : fallback;

// Only the Sacred Union card still draws its own header; photo covers carry the rest.
function TopArtwork() {
  return <div className="invite-top-art sacred-union-art" aria-hidden="true"><span className="union-rule"/></div>
}

function downloadCalendar(i: Invitation) {
  if (!i.wedding_date) return;
  const date = i.wedding_date.replace(/-/g, '');
  const title = `${i.couple_one} & ${i.couple_two} — Wedding Celebration`;
  const escape = (value: string) => value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
  const ics = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ShaadiStories//Wedding//EN','BEGIN:VEVENT',`UID:${i.id}@shaadistories`,`DTSTAMP:${new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'')}`,`DTSTART;VALUE=DATE:${date}`,`SUMMARY:${escape(title)}`,`LOCATION:${escape([i.venue,i.address].filter(Boolean).join(', '))}`,`DESCRIPTION:${escape(i.intro || 'Join us to celebrate!')}`,'END:VEVENT','END:VCALENDAR'].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url; anchor.download = 'our-wedding.ics'; anchor.click();
  URL.revokeObjectURL(url);
}

export default function InvitationPreview({ invitation: i, compact = false, onRSVP }: Props) {
  const template = ['royal', 'blush', 'minimal', 'marigold', 'palace', 'sacred', 'garden', 'elephant', 'sacred-union', 'rajwada'].includes(i.template) ? i.template : 'royal';
  const previewRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const [opened, setOpened] = useState(false);
  const hasLocation = Boolean(i.venue || i.address)

  const one = i.couple_one || 'Your Name'

  const two = i.couple_two || 'Your Name'

  const coverSrc = i.cover_image || coverPhotos[template] || coverPhotos.royal;
  const youtubeRef = useRef<YouTubeAudioHandle>(null);
  const youtubeId = parseYouTubeVideoId(i.music_url);
  const [audioPlaying, setAudioPlaying] = useState(false);
  useLayoutEffect(() => {
    if (compact || !opened || template === 'rajwada') return;
    gsap.registerPlugin(ScrollTrigger);
    const root = previewRef.current;
    if (!root) return;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const cleanups: (() => void)[] = [];
      // Stops the CSS entrance animations from overriding the GSAP tweens.
      root.classList.add('gsap-motion');
      cleanups.push(() => root.classList.remove('gsap-motion'));
      const unionCard = root.querySelector<HTMLElement>('.union-card');
      const cover = root.querySelector('.invite-cover');
      const coverArtwork = root.querySelectorAll('.cover-art-kicker, .cover-art-names, .cover-art-date');
      const emblem = root.querySelector('.invite-emblem')

      const intro = root.querySelectorAll('.invite-inner > .eyebrow, .invite-inner > h1, .invite-inner > .intro')

      const chapters = root.querySelectorAll('.invite-chapter')

      // One short cover reveal, then the names; everything else fades in once on scroll.
      const entrance = gsap.timeline({ defaults: { ease: 'power3.out' } })

      if (unionCard) {
        entrance.from(unionCard, { y: 24, opacity: 0, duration: .7 })
          .from('.union-names > *', { y: 16, opacity: 0, stagger: .08, duration: .5 }, '-=.35')
      } else {
        entrance.from(cover, { clipPath: 'inset(0 0 100% 0)', duration: .8 })
          .from(coverArtwork, { y: 18, opacity: 0, stagger: .08, duration: .5 }, '-=.4')
      }
      entrance.from(emblem, { y: 12, opacity: 0, duration: .45 }, '-=.2')
        .from(intro, { y: 18, opacity: 0, stagger: .08, duration: .55 }, '-=.25')

      chapters.forEach((chapter) => {
        gsap.from(chapter, { y: 24, opacity: 0, duration: .6, ease: 'power2.out', scrollTrigger: { trigger: chapter, start: 'top 88%', once: true } })
      })

      const gallery = root.querySelectorAll('.gallery-tiles img')

      if (gallery.length) gsap.from(gallery, { y: 24, opacity: 0, stagger: .08, duration: .6, ease: 'power2.out', scrollTrigger: { trigger: '.memory-gallery', start: 'top 80%', once: true } })

      const dateAndVenue = root.querySelectorAll('.date-line, .invite-countdown, .venue-line, .address-line, .invite-map-link')

      if (dateAndVenue.length) gsap.from(dateAndVenue, { y: 20, opacity: 0, stagger: .07, duration: .55, ease: 'power2.out', scrollTrigger: { trigger: '.date-line', start: 'top 85%', once: true } })

      return () => cleanups.forEach(cleanup => cleanup());
    }, root);
    return () => media.revert();
  }, [i.id, compact, opened, template]);
  async function copyHashtag() {
    if (!i.hashtag) return;
    try { await navigator.clipboard.writeText(i.hashtag); setCopied(true); window.setTimeout(() => setCopied(false), 1800); } catch { setCopied(false); }
  }
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([i.venue,i.address].filter(Boolean).join(', '))}`;
  function openInvitation() {
    setOpened(true);
    // Browsers only allow sound after a tap, so music starts when the envelope is opened.
    youtubeRef.current?.play();
  }
  const controls = <>
      <div className="invite-interactions">
        {i.wedding_date && <button className="invite-action" onClick={() => downloadCalendar(i)}><CalendarPlus size={15}/> Save the date</button>}
        {youtubeId && opened && <button type="button" className="invite-action" onClick={() => {
          if (audioPlaying) youtubeRef.current?.pause();
          else youtubeRef.current?.play();
        }}>{audioPlaying ? <Pause size={15}/> : <Play size={15}/>} {audioPlaying ? 'Pause music' : 'Play wedding music'}</button>}
      </div>
      {onRSVP && <button className="invite-rsvp" onClick={onRSVP}>Kindly reply · RSVP</button>}
  </>;
  return <article ref={previewRef} className={`invite-preview design-${template} ${compact ? 'compact' : ''} ${opened ? 'is-opened' : ''}`} style={{ '--paper': i.theme, '--accent': i.accent } as CSSProperties}>
    {!opened && <button className='invite-sleeve' type='button' onClick={openInvitation} aria-label={`Open the wedding invitation of ${one} and ${two}`}>
      <span className='sleeve-window'><img src={coverSrc} alt='' loading='eager' decoding='async'/></span>
      <span className='sleeve-seal' aria-hidden='true'>{initial(one)}<i>&</i>{initial(two)}</span>
      <span className='sleeve-kicker'>You’re invited to the wedding of</span>
      <span className='sleeve-names'>{one} <i>&</i> {two}</span>
      <span className='sleeve-family'>{i.family_line || 'Together with their families'}</span>
      <span className='sleeve-date'>{dateLabel(i.wedding_date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, 'A day to remember')}{i.venue ? `, ${i.venue}` : ''}</span>
      <span className='sleeve-hint'>Tap to open</span>
    </button>}
    <div className='invitation-content'>
    {template === 'rajwada' ? <RajwadaInvitation invitation={i} compact={compact} opened={opened} actions={controls}/> : <>
    {!compact && opened && template !== 'sacred-union' && <ThreeDecor theme={template}/>}
    {template === 'sacred-union' && <TopArtwork/>}
    {template === 'sacred-union' ? <div className="invite-cover union-card">
      <div className="union-title"><b>Wedding</b><span>Invitation</span></div>
      <div className="union-picture"><img src={coverSrc} alt={`Wedding of ${one} and ${two}`} decoding="async"/></div>
      {!compact && opened && <UnionScene/>}
      <div className="union-names"><strong>{i.couple_one || 'Your Name'} <i>&</i> {i.couple_two || 'Your Name'}</strong><small>{dateLabel(i.wedding_date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, 'Your wedding date')}</small></div>
    </div> : <div className={`invite-cover cover-art cover-art-${template}`}>
        <img className="cover-photo" src={coverSrc} alt={`Indian wedding setting for ${i.couple_one || "the couple"} and ${i.couple_two || "the couple"}`} decoding="async"/>
        <span className="cover-art-kicker">The wedding of</span>
        <span className="cover-art-names">{i.couple_one || 'Your Name'} <i>&</i> {i.couple_two || 'Your Name'}</span>
        <span className="cover-art-date">{dateLabel(i.wedding_date, { day: 'numeric', month: 'long', year: 'numeric' }, 'A day to remember')}</span>
        <span className="cover-scroll-cue" aria-hidden="true"><ChevronDown size={18} strokeWidth={1.5}/></span>
    </div>}
    <div className="invite-inner">
      {template !== 'minimal' && <div className="ganesh">{template === 'marigold' ? 'शुभ विवाह' : 'ॐ श्री गणेशाय नमः'}</div>}
      <div className="invite-emblem">{template === 'minimal' ? <Sparkles size={22} strokeWidth={1}/> : <Flower2 size={25} strokeWidth={1.15}/>}</div>
      <p className="eyebrow">{template === 'minimal' ? 'A CELEBRATION OF LOVE' : 'THE WEDDING CELEBRATION OF'}</p>
      <h1>{i.couple_one || 'Your Name'} <em>&</em><br/>{i.couple_two || 'Your Name'}</h1>
      <p className="intro">{i.intro}</p><div className="family-blessing invite-chapter"><span>WITH THE BLESSINGS OF</span><b>{i.family_line || "Together with our families"}</b><small>request the honour of your presence</small></div>
      <div className="ornament rule-ornament" aria-hidden="true"/>
      <p className="date-line">{dateLabel(i.wedding_date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, 'Your wedding date')}</p>
      {i.wedding_date && <Countdown date={i.wedding_date}/>}
      <div className="venue-card invite-chapter"><span className="venue-kicker">THE CELEBRATION</span><p className="venue-line">{i.venue}</p><p className="address-line">{i.address}</p>
      {hasLocation && <a className="invite-map-link" href={mapUrl} target="_blank" rel="noreferrer"><MapPin size={14}/> View venue on map</a>}</div>
      <motion.section
        className="celebrations-section invite-chapter"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.18 }}
        variants={{ hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.65, staggerChildren: 0.14, ease: [0.22, 1, 0.36, 1] } } }}
      >
        <motion.div className="celebrations-heading" variants={{ hidden: { opacity: 0, y: 18 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6 } } }}>
          <span>join us for</span>
          <h2>The Celebrations</h2>
          <i className="rule-ornament" aria-hidden="true"/>
        </motion.div>
        <div className="event-list">
          {i.events.map((e, index) => <motion.article
            className="event-row"
            key={e.id}
            variants={{ hidden: { opacity: 0, y: 30, scale: 0.97 }, visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.58, ease: [0.22, 1, 0.36, 1] } } }}
            whileHover={{ y: -5, transition: { duration: 0.22 } }}
            whileTap={{ scale: 0.985 }}
          >
            <span className="event-number">{String(index + 1).padStart(2, '0')}</span>
            <div className="event-details">
              <strong>{e.title}</strong>
              <span className="event-date">{dateLabel(e.date, { weekday: 'short', day: 'numeric', month: 'long' }, 'Date to be announced')} <i>·</i> {e.time}</span>
              <span className="event-place"><MapPin size={13}/>{e.venue}</span>
            </div>
          </motion.article>)}
        </div>
      </motion.section>
      <div className="story-copy invite-chapter">{i.story}</div>
      <section className="memory-gallery invite-chapter"><p className="gallery-script">moments we keep</p><h2>Our Gallery</h2><div className="gallery-tiles"><img loading="lazy" decoding="async" src="https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=500&q=80" alt="Wedding memory"/><img loading="lazy" decoding="async" src="https://images.unsplash.com/photo-1519741497674-611481863552?w=500&q=80" alt="Wedding flowers"/><img loading="lazy" decoding="async" src="https://images.unsplash.com/photo-1606800052052-a08af7148866?w=500&q=80" alt="Wedding celebration"/></div><span className="gallery-count">A FEW MOMENTS TO REMEMBER</span></section>
      {i.hashtag && <button className="invite-hashtag" onClick={copyHashtag} title="Copy wedding hashtag"><span>{i.hashtag}</span>{copied ? <Check size={14}/> : <Copy size={14}/>}</button>}
      <Heart className="invite-heart" size={19} fill="currentColor"/>
      <section className="invite-thankyou invite-chapter"><span>with love and gratitude</span><h2>Thank you</h2><p>for being part of our story</p></section>
      <p className="footer-note">WITH LOVE & BLESSINGS · SHAADISTORIES</p>
      {controls}
    </div>
    <div className="invite-bottom-ornament rule-ornament" aria-hidden="true"/>
    </>}
    </div>
    {youtubeId && <YouTubeAudio key={youtubeId} ref={youtubeRef} videoId={youtubeId} start={i.music_start_seconds || 0} end={i.music_end_seconds || 0} onPlayingChange={setAudioPlaying}/>}
  </article>;
}
