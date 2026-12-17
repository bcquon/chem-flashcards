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
const topicNamesZh = {
  'Structure 1':'物质微粒模型','Structure 2':'键合与结构','Structure 3':'物质分类',
  'Reactivity 1':'化学反应的驱动力','Reactivity 2':'反应量、速率与限度','Reactivity 3':'化学变化机理','Tools':'化学学科技能'
};

function Marked({ children }) {
  const parts = String(children).split(/\*\*(.*?)\*\*/g);
  return <>{parts.map((part, i) => i % 2 ? <strong key={i}>{part}</strong> : part)}</>;
}

const distractors = {
  'fixed, uniform composition':['variable composition','a non-uniform composition','a variable ratio of components'],
  'one type of atom':['two or more different elements','different types of atoms in a fixed ratio','molecules of several compounds'],
  'two or more different elements':['one type of atom','isotopes of a single element','unbonded substances'],
  'chemically bonded':['physically mixed','dissolved in water','separated by filtration'],
  'fixed ratio':['variable ratio','random arrangement','changing proportion'],
  'different numbers of neutrons':['different numbers of protons','different numbers of electrons in neutral atoms','identical mass numbers'],
  'high probability of finding an electron':['certain location of an electron','fixed path followed by an electron','region containing only protons'],
  'simplest whole-number ratio':['actual number of atoms','mass ratio of the isotopes','number of molecules in a mole'],
  'actual number of atoms':['simplest whole-number ratio of atoms','mass of a single atom','number of moles in a sample'],
  'average kinetic energy':['total potential energy','average potential energy','total kinetic energy'],
  'equal numbers of molecules':['equal masses of gas','equal numbers of atoms','equal densities of gas'],
  'proton donor':['proton acceptor','electron-pair acceptor','electron-pair donor'],
  'proton acceptor':['proton donor','electron-pair acceptor','electron-pair donor'],
};
function shuffleItems(items) {
  const result = [...items];
  for (let i=result.length-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [result[i],result[j]]=[result[j],result[i]]; }
  return result;
}

function App() {
  const [activeTopic, setActiveTopic] = useState('Structure 1');
  const [level, setLevel] = useState('SL');
  const [language, setLanguage] = useState('EN');
  const isZh = language === 'ZH';
  const [query, setQuery] = useState('');
  const [goal, setGoal] = useState('all');
  const [mode, setMode] = useState('cards');
  const [answer, setAnswer] = useState(null);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(() => JSON.parse(localStorage.getItem('chem-known') || '[]'));
  const [shuffle, setShuffle] = useState(false);
  const [order, setOrder] = useState([]);

  const available = useMemo(() => cards.filter(card => {
    const levelMatch = level === 'HL' || card.level !== 'HL';
    const topicMatch = card.topic === activeTopic;
    const textMatch = !query || `${card.term} ${card.definition} ${card.zhTerm} ${card.zhDefinition} ${card.code}`.toLowerCase().includes(query.toLowerCase());
    return levelMatch && topicMatch && textMatch && (goal === 'all' || card.goal === goal);
  }), [activeTopic, level, query, goal]);
  const visibleCards = useMemo(() => order.length === available.length && shuffle ? order.map(i => available[i]).filter(Boolean) : available, [available, order, shuffle]);
  const card = visibleCards[index];
  const knownCount = visibleCards.filter(item => known.includes(item.id)).length;

  useEffect(() => { setIndex(0); setFlipped(false); setOrder([]); setAnswer(null); }, [activeTopic, level, query, goal, mode]);
  useEffect(() => { localStorage.setItem('chem-known', JSON.stringify(known)); }, [known]);
  useEffect(() => {
    document.documentElement.lang = isZh ? 'zh-CN' : 'en';
    document.title = isZh ? '化学，清晰易学。— IB 化学闪卡' : 'Chemistry, clearly. — IB Chemistry flashcards';
  }, [isZh]);

  const go = (direction) => { if (!visibleCards.length) return; setIndex(i => (i + direction + visibleCards.length) % visibleCards.length); setFlipped(false); setAnswer(null); };
  const quizCards = useMemo(() => visibleCards.filter(c => c.goal === 'memorize' && /\*\*[^*]+\*\*/.test(c.definition)), [visibleCards]);
  const quizCard = quizCards[index % (quizCards.length || 1)];
  const quizPhrase = quizCard?.definition.match(/\*\*([^*]+)\*\*/)?.[1];
  const quizOptions = useMemo(() => {
    if (!quizCard) return [];
    const correct = quizCard.definition.match(/\*\*([^*]+)\*\*/)?.[1];
    const normalized = correct.toLowerCase();
    const curated = distractors[normalized] || [];
    const sameSection = cards.filter(c => c.goal === 'memorize' && c.id !== quizCard.id && c.topic === quizCard.topic && (level === 'HL' || c.level !== 'HL'));
    const others = cards.filter(c => c.goal === 'memorize' && c.id !== quizCard.id && c.topic !== quizCard.topic && (level === 'HL' || c.level !== 'HL'));
    const phrases = list => shuffleItems(list).flatMap(c => [...c.definition.matchAll(/\*\*([^*]+)\*\*/g)].map(m=>m[1]));
    const unique = [...new Set([...curated, ...phrases(sameSection), ...phrases(others)].filter(v => v && v.toLowerCase() !== normalized && !v.toLowerCase().includes(normalized) && !normalized.includes(v.toLowerCase())))];
    return shuffleItems([...unique.slice(0,3), correct]);
  }, [quizCard, level]);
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

  return <div className="app-shell" lang={isZh?'zh-CN':'en'}>
    <header className="topbar" lang={isZh?'zh-CN':'en'}>
      <a className="brand" href="#" aria-label="Chemistry flashcards home"><span className="brand-mark"><Atom size={19}/></span><span>matter<span className="brand-period">.</span></span><span className="brand-tag">IB CHEMISTRY</span></a>
      <div className="top-links"><span className="edition"><span className="edition-dot"/> {isZh?'2025 课程大纲':'SYLLABUS 2025'}</span><span className="top-divider"/><button className="language-toggle" onClick={()=>setLanguage(isZh?'EN':'ZH')} aria-label={isZh?'Switch to English':'切换至中文'}>{isZh?'EN':'中文'} <ChevronDown size={12}/></button><button className="about-link" onClick={()=>document.getElementById('about-dialog').showModal()}>{isZh?'关于本卡组':'About this deck'} <ArrowRight size={14}/></button></div>
    </header>

    <main>
      <section className="intro">
        <div className="eyebrow"><span className="eyebrow-rule"/> {isZh?'聚焦化学，读懂概念':'YOUR CHEMISTRY, IN FOCUS'}</div>
        <h1>{isZh?<>读懂化学语言。<br/><span>理解化学本质。</span></>:<>Learn the language.<br/><span>Understand the chemistry.</span></>}</h1>
        <p>{isZh?'为 IB 化学课程中的核心术语提供清晰释义。':'Clear definitions for the words that matter in your IB Chemistry course.'}</p>
      </section>

      <section className="workspace" aria-label="Flashcard study area">
        <aside className="sidebar">
          <div className="side-heading">{isZh?'课程目录':'YOUR COURSE'} <span>01 — 07</span></div>
          <nav className="topic-list" aria-label="Syllabus topic">
            {topics.map((topic, i) => <button className={`topic-item ${activeTopic===topic?'selected':''}`} key={topic} onClick={()=>setActiveTopic(topic)} aria-label={`${topic}: ${topicNames[topic]}`} title={`${topic}: ${topicNames[topic]}`}>
              <span className="topic-number">{String(i+1).padStart(2,'0')}</span><span className="topic-text"><b>{topic}</b><small>{isZh?topicNamesZh[topic]:topicNames[topic]}</small></span>{activeTopic===topic&&<span className="topic-current"/>}
            </button>)}
          </nav>
          <div className="sidebar-note"><span className="note-spark"><Sparkles size={15}/></span><p><b>{isZh?'让知识彼此连接。':'Small ideas, connected.'}</b><br/>{isZh?'从一个术语开始，逐步建立扎实基础。':'Build a strong foundation one term at a time.'}</p></div>
          <div className="side-foot">{isZh?'依据 IB 化学指南':'BASED ON THE IB CHEMISTRY GUIDE'} <span>·</span> {isZh?'2025 首次评估':'FIRST ASSESSMENT 2025'}</div>
        </aside>

        <section className="study-panel">
          <div className="study-toolbar">
            <div className="current-topic"><span className="current-topic-label">{isZh?'当前学习':'NOW STUDYING'}</span><span className="current-topic-title">{activeTopic}<span className="slash">/</span>{isZh?topicNamesZh[activeTopic]:topicNames[activeTopic]}</span></div>
            <div className="toolbar-right">
              <div className="level-switch" aria-label="Course level"><button className={level==='SL'?'level-active':''} onClick={()=>setLevel('SL')}>SL</button><button className={level==='HL'?'level-active':''} onClick={()=>setLevel('HL')}>HL</button></div>
              <span className="level-note">{isZh?(level==='SL'?'标准水平':'高阶水平'):(level==='SL'?'STANDARD LEVEL':'HIGHER LEVEL')}</span>
            </div>
          </div>

          <div className="deck-controls"><div className="deck-count"><BookOpen size={14}/><span><b>{visibleCards.length}</b> {isZh?'个术语':'terms'}</span><span className="count-divider"/><span>{knownCount} {isZh?'已掌握':'learned'}</span></div><label className="search-box"><Search size={15}/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder={isZh?'搜索术语':'Find a term'} aria-label={isZh?'搜索术语':'Search terms'}/>{query&&<button onClick={()=>setQuery('')} aria-label={isZh?'清除搜索':'Clear search'}><X size={14}/></button>}</label></div>

          <div className="study-options"><label>{isZh?'学习目标':'Study goal'} <select value={goal} onChange={e=>setGoal(e.target.value)}><option value="all">{isZh?'全部':'All terms'}</option><option value="memorize">{isZh?'背诵':'Memorize'}</option><option value="recognize">{isZh?'识别':'Recognize'}</option></select></label><button onClick={()=>setMode(mode==='cards'?'quiz':'cards')}>{mode==='cards'?(isZh?'选择题练习':'Multiple choice quiz'):(isZh?'返回闪卡':'Back to flashcards')}</button></div>

          {mode === 'quiz' ? (quizCard ? <div className="quiz"><div className="card-label">{isZh?'填空练习':'FILL IN THE BLANK'} · {index % quizCards.length + 1} / {quizCards.length}</div><h2>{isZh?quizCard.zhTerm:quizCard.term}</h2><p>{quizCard.definition.replace(/\*\*([^*]+)\*\*/, '________').replaceAll('**','')}</p>{isZh&&<small>请从英文选项中选择对应的关键短语。</small>}<div className="quiz-options">{quizOptions.map(option=><button key={option} onClick={()=>setAnswer(option)} disabled={answer!==null} className={answer!==null?(option===quizPhrase?'correct':option===answer?'incorrect':''):''}>{option}</button>)}</div>{answer!==null&&<p role="status">{answer===quizPhrase?(isZh?'回答正确':'Correct'):(isZh?'再记住正确答案。':'Review the correct answer above.')}</p>}<button className="quiz-next" onClick={()=>{setIndex(i=>(i+1)%quizCards.length);setAnswer(null)}}>{isZh?'下一题':'Next question'} →</button></div> : <div className="empty-state"><b>{isZh?'没有可用的背诵题目':'No memorization questions in this selection'}</b><span>{isZh?'选择其他主题或学习目标。':'Choose another topic or study goal.'}</span></div>) : card ? <>
            <button className={`flashcard ${flipped?'is-flipped':''}`} onClick={()=>setFlipped(value=>!value)} aria-label={flipped?'Show term':'Reveal definition'}>
              <div className="card-topline"><span className="card-code">{card.code} · {card.goal==='memorize'?(isZh?'背诵':'MEMORIZE'):(isZh?'识别':'RECOGNIZE')}</span><span className="card-level">{isZh?(card.level==='HL'?'HL 拓展':'SL + HL'):(card.level==='HL'?'HL EXTENSION':'SL + HL')}</span></div>
              {!flipped ? <div className="card-front"><span className="card-label">{isZh?'核心术语':'KEY TERM'}</span><span className="term">{isZh?card.zhTerm:card.term}</span>{isZh&&<span className="term-original">{card.term}</span>}<span className="term-hint">{isZh?'先想一想，再翻开查看释义。':'Think it through, then reveal the definition.'}</span></div> : <div className="card-back"><span className="card-label">{isZh?'术语释义':'DEFINITION'}</span><span className="definition" lang={isZh?'zh-CN':'en'}><Marked>{isZh?card.zhDefinition:card.definition}</Marked></span><span className="source-note">{isZh?'IB 化学指南':'IB Chemistry guide'} <span>·</span> {card.code}</span></div>}
              <span className="flip-cue"><span className="flip-key">SPACE</span> {isZh?(flipped?'查看术语':'翻开释义'):(flipped?'TO SEE TERM':'TO REVEAL')} <ChevronDown size={13}/></span>
              <span className="card-decoration"><span/><span/><span/></span>
            </button>
            <div className="card-actions"><button className="icon-button" onClick={randomize} aria-label={isZh?(shuffle?'关闭随机顺序':'打乱卡片'):(shuffle?'Turn off shuffle':'Shuffle cards')} title={isZh?'随机':'Shuffle'}><Shuffle size={16}/></button><div className="pagination"><button className="arrow-button" onClick={()=>go(-1)} aria-label={isZh?'上一张':'Previous card'}><ArrowLeft size={17}/></button><span className="card-progress"><b>{String(index+1).padStart(2,'0')}</b><i>/</i>{String(visibleCards.length).padStart(2,'0')}</span><button className="arrow-button arrow-next" onClick={()=>go(1)} aria-label={isZh?'下一张':'Next card'}><ArrowRight size={17}/></button></div><button className={`learn-button ${card&&known.includes(card.id)?'learned':''}`} onClick={toggleKnown}>{card&&known.includes(card.id)?<><Check size={15}/> {isZh?'已掌握':'LEARNED'}</>:<>{isZh?'标记为已掌握':'MARK LEARNED'} <Check size={15}/></>}</button></div>
            <div className="progress-line"><span style={{width:`${visibleCards.length?((index+1)/visibleCards.length)*100:0}%`}}/></div>
          </> : <div className="empty-state"><Search size={23}/><b>{isZh?'没有找到术语':'No terms found'}</b><span>{isZh?'试试其他关键词，或选择其他主题。':'Try another search or choose a different topic.'}</span><button onClick={()=>setQuery('')}>{isZh?'清除搜索':'Clear search'}</button></div>}

          <div className="study-footer"><span><FlaskConical size={14}/> {isZh?'一次掌握一个概念':'ONE DEFINITION AT A TIME'}</span><span className="keyboard-hint"><Command size={12}/> <b>SPACE</b> {isZh?'翻卡':'FLIP'} <span>·</span> <b>← →</b> {isZh?'切换':'MOVE'}</span></div>
        </section>
      </section>
      <footer className="page-footer"><span>{isZh?'为好奇的头脑而做':'MADE FOR CURIOUS MINDS'}</span><span>{isZh?'化学，是一种看待世界的方式。':'CHEMISTRY IS A WAY OF SEEING THE WORLD.'}</span></footer>
    </main>
    <dialog id="about-dialog" className="about-dialog"><button className="dialog-close" onClick={()=>document.getElementById('about-dialog').close()} aria-label={isZh?'关闭':'Close'}><X size={18}/></button><div className="dialog-icon"><GraduationCap size={20}/></div><span className="eyebrow">{isZh?'初版原型':'A FIRST DRAFT'}</span><h2>{isZh?'更清晰地走进化学。':'A clearer way into chemistry.'}</h2><p>{isZh?'本原型将大纲术语整理为七个部分。释义为 IB 化学指南内容的简明转述；高亮部分是考试作答时值得记住的核心概念。':'This prototype organizes syllabus terminology into the seven requested sections. Definitions are concise paraphrases of the IB Chemistry guide; the highlighted phrases mark the ideas most worth remembering in an exam answer.'}</p><p className="dialog-small">{isZh?'默认选择 SL。切换到 HL 可查看高阶拓展卡。标有“SL + HL”的卡片为两个课程级别共用。':'SL is selected by default. Switch to HL to include the higher-level extension cards. Cards marked “SL + HL” are shared across both courses.'}</p><button className="dialog-done" onClick={()=>document.getElementById('about-dialog').close()}>{isZh?'返回学习':'BACK TO STUDYING'} <ArrowRight size={15}/></button></dialog>
  </div>;
}

createRoot(document.getElementById('root')).render(<App/>);
