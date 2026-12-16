import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Atom, ArrowLeft, ArrowRight, BookOpen, Check, ChevronDown, Command, FlaskConical, GraduationCap, Search, Shuffle, Sparkles, X } from 'lucide-react';
import './styles.css';
import { cards } from './data.js';

const topics = ['Structure 1', 'Structure 2', 'Structure 3', 'Reactivity 1', 'Reactivity 2', 'Reactivity 3', 'Tools'];
const topicNames = {
  'Structure 1':'Particulate nature of matter','Structure 2':'Bonding & structure','Structure 3':'Classification of matter',
  'Reactivity 1':'What drives reactions?','Reactivity 2':'How much, how fast, how far?','Reactivity 3':'Mechanisms of chemical change','Tools':'Skills for chemistry'
};

function Marked({ children }) {
  const parts = String(children).split(/\*\*(.*?)\*\*/g);
  return <>{parts.map((part, i) => i % 2 ? <strong key={i}>{part}</strong> : part)}</>;
}

function App() {
  const [activeTopic, setActiveTopic] = useState('Structure 1');
  const [level, setLevel] = useState('SL');
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(() => JSON.parse(localStorage.getItem('chem-known') || '[]'));
  const [shuffle, setShuffle] = useState(false);
  const [order, setOrder] = useState([]);

  const available = useMemo(() => cards.filter(card => {
    const levelMatch = level === 'HL' || card.level !== 'HL';
    const topicMatch = card.topic === activeTopic;
    const textMatch = !query || `${card.term} ${card.definition} ${card.code}`.toLowerCase().includes(query.toLowerCase());
    return levelMatch && topicMatch && textMatch;
  }), [activeTopic, level, query]);
  const visibleCards = useMemo(() => order.length === available.length && shuffle ? order.map(i => available[i]).filter(Boolean) : available, [available, order, shuffle]);
  const card = visibleCards[index];
  const knownCount = visibleCards.filter(item => known.includes(item.id)).length;

  useEffect(() => { setIndex(0); setFlipped(false); setOrder([]); }, [activeTopic, level, query]);
  useEffect(() => { localStorage.setItem('chem-known', JSON.stringify(known)); }, [known]);

  const go = (direction) => { if (!visibleCards.length) return; setIndex(i => (i + direction + visibleCards.length) % visibleCards.length); setFlipped(false); };
  const toggleKnown = () => { if (!card) return; setKnown(prev => prev.includes(card.id) ? prev.filter(id => id !== card.id) : [...prev, card.id]); };
  const randomize = () => {
    if (shuffle) { setShuffle(false); setOrder([]); setIndex(0); return; }
    const indices = visibleCards.map((_, i) => i);
    for (let i=indices.length-1; i>0; i--) { const j=Math.floor(Math.random()*(i+1)); [indices[i],indices[j]]=[indices[j],indices[i]]; }
    setOrder(indices); setShuffle(true); setIndex(0); setFlipped(false);
  };

  useEffect(() => {
    const handleKey = (event) => {
      if (event.target instanceof HTMLInputElement) return;
      if (event.code === 'Space') { event.preventDefault(); setFlipped(value => !value); }
      if (event.key === 'ArrowRight') go(1);
      if (event.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', handleKey); return () => window.removeEventListener('keydown', handleKey);
  }, [visibleCards.length]);

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#" aria-label="Chemistry flashcards home"><span className="brand-mark"><Atom size={19}/></span><span>matter<span className="brand-period">.</span></span><span className="brand-tag">IB CHEMISTRY</span></a>
      <div className="top-links"><span className="edition"><span className="edition-dot"/> SYLLABUS 2025</span><span className="top-divider"/><button className="about-link" onClick={()=>document.getElementById('about-dialog').showModal()}>About this deck <ArrowRight size={14}/></button></div>
    </header>

    <main>
      <section className="intro">
        <div className="eyebrow"><span className="eyebrow-rule"/> YOUR CHEMISTRY, IN FOCUS</div>
        <h1>Learn the language.<br/><span>Understand the chemistry.</span></h1>
        <p>Clear definitions for the words that matter in your IB Chemistry course.</p>
      </section>

      <section className="workspace" aria-label="Flashcard study area">
        <aside className="sidebar">
          <div className="side-heading">YOUR COURSE <span>01 — 07</span></div>
          <nav className="topic-list" aria-label="Syllabus topic">
            {topics.map((topic, i) => <button className={`topic-item ${activeTopic===topic?'selected':''}`} key={topic} onClick={()=>setActiveTopic(topic)} aria-label={`${topic}: ${topicNames[topic]}`} title={`${topic}: ${topicNames[topic]}`}>
              <span className="topic-number">{String(i+1).padStart(2,'0')}</span><span className="topic-text"><b>{topic}</b><small>{topicNames[topic]}</small></span>{activeTopic===topic&&<span className="topic-current"/>}
            </button>)}
          </nav>
          <div className="sidebar-note"><span className="note-spark"><Sparkles size={15}/></span><p><b>Small ideas, connected.</b><br/>Build a strong foundation one term at a time.</p></div>
          <div className="side-foot">BASED ON THE IB CHEMISTRY GUIDE <span>·</span> FIRST ASSESSMENT 2025</div>
        </aside>

        <section className="study-panel">
          <div className="study-toolbar">
            <div className="current-topic"><span className="current-topic-label">NOW STUDYING</span><span className="current-topic-title">{activeTopic}<span className="slash">/</span>{topicNames[activeTopic]}</span></div>
            <div className="toolbar-right">
              <div className="level-switch" aria-label="Course level"><button className={level==='SL'?'level-active':''} onClick={()=>setLevel('SL')}>SL</button><button className={level==='HL'?'level-active':''} onClick={()=>setLevel('HL')}>HL</button></div>
              <span className="level-note">{level==='SL'?'STANDARD LEVEL':'HIGHER LEVEL'}</span>
            </div>
          </div>

          <div className="deck-controls"><div className="deck-count"><BookOpen size={14}/><span><b>{visibleCards.length}</b> terms</span><span className="count-divider"/><span>{knownCount} learned</span></div><label className="search-box"><Search size={15}/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Find a term" aria-label="Search terms"/>{query&&<button onClick={()=>setQuery('')} aria-label="Clear search"><X size={14}/></button>}</label></div>

          {card ? <>
            <button className={`flashcard ${flipped?'is-flipped':''}`} onClick={()=>setFlipped(value=>!value)} aria-label={flipped?'Show term':'Reveal definition'}>
              <div className="card-topline"><span className="card-code">{card.code}</span><span className="card-level">{card.level==='HL'?'HL EXTENSION':'SL + HL'}</span></div>
              {!flipped ? <div className="card-front"><span className="card-label">KEY TERM</span><span className="term">{card.term}</span><span className="term-hint">Think it through, then reveal the definition.</span></div> : <div className="card-back"><span className="card-label">DEFINITION</span><span className="definition"><Marked>{card.definition}</Marked></span><span className="source-note">IB Chemistry guide <span>·</span> {card.code}</span></div>}
              <span className="flip-cue"><span className="flip-key">SPACE</span> TO {flipped?'SEE TERM':'REVEAL'} <ChevronDown size={13}/></span>
              <span className="card-decoration"><span/><span/><span/></span>
            </button>
            <div className="card-actions"><button className="icon-button" onClick={randomize} aria-label={shuffle?'Turn off shuffle':'Shuffle cards'} title="Shuffle"><Shuffle size={16}/></button><div className="pagination"><button className="arrow-button" onClick={()=>go(-1)} aria-label="Previous card"><ArrowLeft size={17}/></button><span className="card-progress"><b>{String(index+1).padStart(2,'0')}</b><i>/</i>{String(visibleCards.length).padStart(2,'0')}</span><button className="arrow-button arrow-next" onClick={()=>go(1)} aria-label="Next card"><ArrowRight size={17}/></button></div><button className={`learn-button ${card&&known.includes(card.id)?'learned':''}`} onClick={toggleKnown}>{card&&known.includes(card.id)?<><Check size={15}/> LEARNED</>:<>MARK LEARNED <Check size={15}/></>}</button></div>
            <div className="progress-line"><span style={{width:`${visibleCards.length?((index+1)/visibleCards.length)*100:0}%`}}/></div>
          </> : <div className="empty-state"><Search size={23}/><b>No terms found</b><span>Try another search or choose a different topic.</span><button onClick={()=>setQuery('')}>Clear search</button></div>}

          <div className="study-footer"><span><FlaskConical size={14}/> ONE DEFINITION AT A TIME</span><span className="keyboard-hint"><Command size={12}/> <b>SPACE</b> FLIP <span>·</span> <b>← →</b> MOVE</span></div>
        </section>
      </section>
      <footer className="page-footer"><span>MADE FOR CURIOUS MINDS</span><span>CHEMISTRY IS A WAY OF SEEING THE WORLD.</span></footer>
    </main>
    <dialog id="about-dialog" className="about-dialog"><button className="dialog-close" onClick={()=>document.getElementById('about-dialog').close()} aria-label="Close"><X size={18}/></button><div className="dialog-icon"><GraduationCap size={20}/></div><span className="eyebrow">A FIRST DRAFT</span><h2>A clearer way into chemistry.</h2><p>This prototype organizes syllabus terminology into the seven requested sections. Definitions are concise paraphrases of the IB Chemistry guide; the highlighted phrases mark the ideas most worth remembering in an exam answer.</p><p className="dialog-small">SL is selected by default. Switch to HL to include the higher-level extension cards. Cards marked “SL + HL” are shared across both courses.</p><button className="dialog-done" onClick={()=>document.getElementById('about-dialog').close()}>BACK TO STUDYING <ArrowRight size={15}/></button></dialog>
  </div>;
}

createRoot(document.getElementById('root')).render(<App/>);
