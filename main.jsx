import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { AnimatePresence, motion } from "framer-motion";
import "./style.css";

const scenes = [
  { image: "./images/scene-1-boy-cat.png", alt: "Cowok memeluk kucing di kamar saat sunset", kind: "tap" },
  { image: "./images/scene-2-nanay-room.png", alt: "Nanay berhijab di ruangan hangat", line: "YAYANGGGGGG!" },
  { image: "./images/scene-3-tidung-sunset.png", alt: "Nanay di tepi danau Tidung Island saat sunset", line: "yayang sayang aku gaaaa!?" },
  { image: "./images/scene-4-tidung-night.png", alt: "Nanay di tepi danau pada malam hari", line: "masaa udahh cantik imut gini ga disayang sihh" },
  { image: "./images/scene-5-kids.png", alt: "Dua karakter anak kecil duduk berdampingan", line: "coba usap kepala kitaaa", kind: "pet" }
];

function App() {
  const [scene, setScene] = useState(0);
  const [tap, setTap] = useState(0);
  const [cloud, setCloud] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [musicPanel, setMusicPanel] = useState(false);
  const [musicVolume, setMusicVolume] = useState(28);
  const [sfxVolume, setSfxVolume] = useState(45);
  const [petted, setPetted] = useState(false);
  const [petting, setPetting] = useState(false);
  const [final, setFinal] = useState(false);
  const [answer, setAnswer] = useState(false);
  const [songStarted, setSongStarted] = useState(false);
  const audioCtx = useRef(null);
  const musicTimer = useRef(null);
  const lastY = useRef(null);

  const tone = (freq=600, duration=.09, type="square", volume=.08) => {
    if (!audioCtx.current) audioCtx.current = new (window.AudioContext || window.webkitAudioContext)();
    const ctx = audioCtx.current;
    if (ctx.state === "suspended") ctx.resume();
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(Math.max(.001, volume * sfxVolume / 100), ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + duration);
    osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + duration);
  };

  // A tiny original chiptune/music-box loop made with Web Audio; no external audio file required.
  useEffect(() => {
    if (!musicOn || final) {
      if (musicTimer.current) clearInterval(musicTimer.current);
      return;
    }
    if (!audioCtx.current) audioCtx.current = new (window.AudioContext || window.webkitAudioContext)();
    const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46, 523.25, 659.25, 783.99, 1046.5];
    let i = 0;
    const play = () => {
      const ctx = audioCtx.current;
      if (ctx.state === "suspended") ctx.resume();
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = "triangle"; osc.frequency.value = notes[i++ % notes.length];
      const vol = (musicVolume / 100) * .035;
      gain.gain.setValueAtTime(.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(Math.max(.001, vol), ctx.currentTime + .025);
      gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .34);
      osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + .36);
    };
    play(); musicTimer.current = setInterval(play, 390);
    return () => clearInterval(musicTimer.current);
  }, [musicOn, musicVolume, final]);

  const go = (n) => {
    tone(420, .12, "triangle", .06);
    setCloud(true);
    setTimeout(() => {
      setScene(n); setTap(0); setPetted(false); setCloud(false);
    }, 850);
  };

  const firstSceneTap = () => {
    if (!musicOn) setMusicOn(true);
    tone(720, .07);
    if (tap === 0) setTap(1);
    else if (tap === 1) { setTap(2); tone(880, .12, "sine", .07); }
    else go(1);
  };

  const beginPet = () => {
    if (petted) return;
    setPetting(true);
    tone(950, .18, "sine", .1);
    setTimeout(() => {
      setPetting(false); setPetted(true); setFinal(true);
      setMusicOn(false);
      tone(1046, .3, "sine", .1);
    }, 950);
  };

  const handlePetMove = (e) => {
    if (petted) return;
    const y = e.clientY ?? e.touches?.[0]?.clientY;
    if (lastY.current !== null && y !== undefined && Math.abs(y - lastY.current) > 10) beginPet();
    if (y !== undefined) lastY.current = y;
  };

  const restart = () => {
    setScene(0); setTap(0); setCloud(false); setPetted(false); setFinal(false);
    setAnswer(false); setSongStarted(false); setMusicOn(false);
  };

  const startMusic = () => {
    setMusicOn(true);
    if (audioCtx.current?.state === "suspended") audioCtx.current.resume();
  };

  return <main className={`game ${final ? "final-mode" : ""}`}>
    <div className="stars" aria-hidden="true">{Array.from({length:22},(_,i)=><i key={i} style={{left:`${(i*43)%97}%`,top:`${(i*67)%91}%`,animationDelay:`${i*.23}s`}}>✦</i>)}</div>
    <button className="music-button" onClick={()=>setMusicPanel(v=>!v)} aria-label="Pengaturan musik">{musicOn ? "♫" : "♪̸"}</button>
    {musicPanel && <div className="music-panel">
      <strong>♫ MUSIC SETTINGS</strong>
      <label><input type="checkbox" checked={musicOn} onChange={e=>setMusicOn(e.target.checked)}/> Music {musicOn?"ON":"OFF"}</label>
      <label>Music volume <input type="range" min="0" max="100" value={musicVolume} onChange={e=>setMusicVolume(+e.target.value)}/></label>
      <label>Sound effects <input type="range" min="0" max="100" value={sfxVolume} onChange={e=>setSfxVolume(+e.target.value)}/></label>
      <small>Musik chiptune original untuk scene 1–5.</small>
    </div>}

    {!final ? <AnimatePresence mode="wait">
      <motion.section key={scene} className={`scene scene-${scene+1}`} initial={{opacity:0,scale:.985}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:1.02}} transition={{duration:.35}}>
        <div className="art-wrap">
          <img className="scene-art" src={scenes[scene].image} alt={scenes[scene].alt} draggable="false"/>
          {scene===0 && <button className="tap-layer" onClick={firstSceneTap} aria-label="Ketuk karakter">
            {tap===0 ? <span className="hint">TAP THE CHARACTER ♡</span> : <span className="bubble boy-bubble">{tap===1 ? "liat tuh Mel ada mamakmu" : "meow~"}</span>}
          </button>}
          {scene>0 && <div className="dialog-wrap">
            <div className={`bubble ${scene===1?"big-bubble":""}`}>{scenes[scene].line}</div>
            {scene===4 && !petted && <div className="pet-hint">☝︎ <span>usap kepala kitaaa</span></div>}
          </div>}
          {scene===4 && <div className={`pet-zone ${petting?"wiggle":""}`} onPointerDown={handlePetMove} onPointerMove={handlePetMove} onTouchStart={handlePetMove} onTouchMove={handlePetMove} onClick={beginPet} role="button" aria-label="Usap kepala kedua karakter"><span className="pet-heart">♡</span></div>}
        </div>
        {scene>0 && scene<4 && <button className="next-button" onClick={()=>go(scene+1)} aria-label="Scene berikutnya">&gt;</button>}
        {scene===4 && <div className="bottom-hint">{petted?"AWWW! ♡":"Tap atau usap area kepala mereka ♡"}</div>}
      </motion.section>
    </AnimatePresence> : <section className="ending">
      <div className="tulip-field" aria-hidden="true">{Array.from({length:38},(_,i)=><span key={i} style={{left:`${(i*37)%100}%`,top:`${(i*61)%100}%`,animationDelay:`${(i%9)*.22}s`,fontSize:`${18+(i%4)*9}px`}}>{["🌷","💗","✦","🌷","♡"][i%5]}</span>)}</div>
      {!answer ? <>
        <div className="end-heading">A LITTLE SURPRISE FOR YOU ♡</div>
        <div className="spotify-card">
          <div className="song-title">OUR SONG ♡</div>
          <iframe title="Spotify Keep Me" src="https://open.spotify.com/embed/track/5xYpEeGFXmkGMBQ22NfKfO?utm_source=generator&theme=0" width="100%" height="152" frameBorder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>
          <button className="play-song" onClick={()=>{setSongStarted(true); window.open("https://open.spotify.com/track/5xYpEeGFXmkGMBQ22NfKfO","_blank","noopener,noreferrer");}}>Play our song ♡</button>
          {songStarted && <p className="song-note">Putar lagu dari Spotify di atas, lalu baca pesan kecil ini ♡</p>}
        </div>
        <motion.div className="confession" initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{delay:.35}}>
          <div className="confession-title">♡ FOR NANAY ♡</div>
          <p>Iyang sayang bangett sama Nanayy, aku harap kita bisa saling sayang terus sampai nanti, selamanya, Nanay mau gaa?</p>
          <div className="answers">
            <button onClick={()=>setAnswer(true)}>MAUUU BANGETT! ♡</button>
            <button onClick={()=>setAnswer(true)}>IYAAA SAYANGG! 💗</button>
          </div>
        </motion.div>
      </> : <motion.div className="win-card" initial={{scale:.7,opacity:0}} animate={{scale:1,opacity:1}}>
        <div className="big-hearts">💗 💖 💗</div>
        <h1>YEAYYY, I LOVE YOU NANAYYY! ♡</h1>
        <div className="win-tulips">🌷 🌷 🌷 🌷 🌷</div>
        <button className="restart" onClick={restart}>Play again ♡</button>
      </motion.div>}
    </section>}
    <AnimatePresence>{cloud && <motion.div className="cloud-transition" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.25}}><div className="cloud-puffs">☁ ☁ ☁ ☁ ☁ ☁</div></motion.div>}</AnimatePresence>
    <div className="credit">MADE WITH LOVE, ESPECIALLY FOR NANAY ♡</div>
  </main>;
}

createRoot(document.getElementById("root")).render(<App />);
