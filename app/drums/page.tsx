"use client";
import React, { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import * as Tone from "tone";
import { ArrowLeft, Play, Square, Music, Disc, Zap } from "lucide-react";
import Link from "next/link";

const OSC_TYPE: "sine" = "sine";

// Используем 'code' для физических клавиш (не зависит от языка)
const DRUM_KIT = [
  { id: "kick", label: "Kick", key: "Space", code: "Space", color: "#ff0055" },
  { id: "snare", label: "Snare", key: "J", code: "KeyJ", color: "#00ccff" },
  { id: "hihat", label: "Hi-Hat", key: "K", code: "KeyK", color: "#ffcc00" },
  { id: "tomHigh", label: "Tom H", key: "U", code: "KeyU", color: "#00ff88" },
  { id: "tomLow", label: "Tom L", key: "I", code: "KeyI", color: "#8800ff" },
  { id: "crash", label: "Crash", key: "L", code: "KeyL", color: "#ffffff" },
];

export default function DrumStudio() {
  const [activePad, setActivePad] = useState<string | null>(null);
  const [isLooping, setIsLooping] = useState(false);
  const [shake, setShake] = useState(false);
  const drumRef = useRef<{ [key: string]: any }>({});
  const loopRef = useRef<Tone.Loop | null>(null);

  useEffect(() => {
    // Настройка звукового движка
    const reverb = new Tone.Reverb({ decay: 2, wet: 0.25 }).toDestination();
    const compressor = new Tone.Compressor(-15, 4).toDestination();

    drumRef.current.kick = new Tone.MembraneSynth({
      pitchDecay: 0.05, octaves: 10, oscillator: { type: OSC_TYPE },
      envelope: { attack: 0.001, decay: 0.4, sustain: 0, release: 1.2 }
    }).connect(compressor);

    drumRef.current.snare = new Tone.NoiseSynth({
      noise: { type: "white" },
      envelope: { attack: 0.001, decay: 0.2, sustain: 0 }
    }).connect(reverb);

    drumRef.current.hihat = new Tone.MetalSynth({
      envelope: { attack: 0.001, decay: 0.1, release: 0.05 },
      harmonicity: 5.1, modulationIndex: 32, resonance: 4000, octaves: 1.5
    }).connect(reverb);
    drumRef.current.hihat.frequency.value = 250;

    const tomOpts = { pitchDecay: 0.06, octaves: 4, oscillator: { type: OSC_TYPE } };
    drumRef.current.tomHigh = new Tone.MembraneSynth(tomOpts).connect(reverb);
    drumRef.current.tomLow = new Tone.MembraneSynth(tomOpts).connect(reverb);

    loopRef.current = new Tone.Loop((time) => {
      drumRef.current.kick.triggerAttackRelease("C1", "8n", time);
      Tone.Draw.schedule(() => { setShake(true); setTimeout(() => setShake(false), 50); }, time);
    }, "4n");

    return () => {
      Object.values(drumRef.current).forEach(inst => inst.dispose());
      loopRef.current?.dispose();
    };
  }, []);

  const playDrum = useCallback(async (id: string) => {
    // Важно: запускаем контекст при каждом взаимодействии
    if (Tone.context.state !== 'running') await Tone.start();
    
    setActivePad(id);
    setTimeout(() => setActivePad(null), 100);

    if (id === 'kick') {
      setShake(true);
      setTimeout(() => setShake(false), 50);
    }

    const now = Tone.now();
    switch (id) {
      case "kick": drumRef.current.kick.triggerAttackRelease("C1", "8n", now); break;
      case "snare": drumRef.current.snare.triggerAttackRelease("8n", now); break;
      case "hihat": drumRef.current.hihat.triggerAttackRelease("32n", now); break;
      case "tomHigh": drumRef.current.tomHigh.triggerAttackRelease("G2", "8n", now); break;
      case "tomLow": drumRef.current.tomLow.triggerAttackRelease("A1", "8n", now); break;
      case "crash": drumRef.current.hihat.triggerAttackRelease("4n", now, 0.6); break;
    }
  }, []);

  const toggleLoop = async () => {
    if (Tone.context.state !== 'running') await Tone.start();
    if (!isLooping) {
      Tone.Transport.start();
      loopRef.current?.start(0);
    } else {
      Tone.Transport.stop();
      loopRef.current?.stop();
    }
    setIsLooping(!isLooping);
  };

  // ОБРАБОТЧИК КЛАВИШ: Исправлен для любых раскладок
  useEffect(() => {
    const handleKeyDown = async (e: KeyboardEvent) => {
      // Игнорируем, если пользователь пишет в инпуте
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      const pad = DRUM_KIT.find(d => d.code === e.code);
      if (pad) {
        e.preventDefault();
        // Принудительный старт звука при нажатии клавиши
        if (Tone.context.state !== 'running') await Tone.start();
        playDrum(pad.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [playDrum]);

  return (
    <motion.main 
      animate={shake ? { x: [-4, 4, -4, 4, 0], y: [-2, 2, -2, 2, 0] } : {}}
      transition={{ duration: 0.1 }}
      className="fixed inset-0 bg-[#020202] flex flex-col items-center justify-between p-4 md:p-10 overflow-hidden select-none touch-none text-white"
    >
      {/* HEADER */}
      <div className="w-full max-w-5xl flex flex-col md:flex-row justify-between items-center gap-6 bg-white/[0.03] backdrop-blur-3xl p-6 md:p-8 rounded-[3rem] border border-white/10 shadow-2xl">
        <div className="flex items-center gap-5">
          <div className="p-4 bg-orange-600 rounded-2xl shadow-[0_0_30px_rgba(234,88,12,0.4)]">
            <Zap size={28} className="text-black" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tighter italic">DRUM STATION</h1>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <p className="text-[10px] uppercase tracking-[0.4em] text-white/30 font-bold">Live Performance Mode</p>
            </div>
          </div>
        </div>
        
        <button 
          onClick={toggleLoop}
          className={`px-10 py-4 rounded-full border text-[11px] uppercase tracking-[0.2em] font-black transition-all flex items-center gap-4
            ${isLooping ? 'bg-orange-500 border-orange-400 text-black shadow-[0_0_40px_rgba(255,165,0,0.3)]' : 'bg-white/5 border-white/10 text-white/40 hover:text-white'}
          `}
        >
          {isLooping ? <Square size={14} fill="black" /> : <Play size={14} fill="currentColor" />}
          {isLooping ? "Mute Loop" : "Test Beat"}
        </button>
      </div>

      {/* PADS GRID */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-8 w-full max-w-5xl px-2">
        {DRUM_KIT.map((pad) => (
          <motion.button
            key={pad.id}
            onPointerDown={() => playDrum(pad.id)}
            whileTap={{ scale: 0.94, filter: "brightness(1.5)" }}
            className={`relative h-32 md:h-52 rounded-[2.5rem] border transition-all duration-75 flex flex-col items-center justify-center gap-3 overflow-hidden
              ${activePad === pad.id ? 'bg-white/10' : 'bg-white/[0.02] border-white/5 hover:border-white/20'}
            `}
            style={{ 
              borderColor: activePad === pad.id ? pad.color : '',
              boxShadow: activePad === pad.id ? `0 0 50px ${pad.color}44` : 'none'
            }}
          >
            <span className={`text-3xl md:text-5xl font-black italic tracking-tighter transition-all ${activePad === pad.id ? 'text-white scale-110' : 'text-white/10'}`}>
              {pad.label}
            </span>
            <div className={`px-4 py-1 rounded-full border text-[10px] font-black uppercase transition-all
              ${activePad === pad.id ? 'bg-white text-black border-white' : 'border-white/5 text-white/5'}
            `}>
              {pad.key}
            </div>

            <AnimatePresence>
              {activePad === pad.id && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 0.5, scale: 1.2 }} exit={{ opacity: 0 }}
                  className="absolute inset-0 z-[-1]"
                  style={{ backgroundColor: pad.color, filter: 'blur(45px)' }}
                />
              )}
            </AnimatePresence>
          </motion.button>
        ))}
      </div>

      {/* FOOTER */}
      <div className="w-full max-w-xl flex flex-col items-center gap-8 mb-4">
        <div className="flex items-center gap-4 opacity-5">
          <Disc className="animate-spin" style={{ animationDuration: '8s' }} />
          <div className="w-48 h-px bg-white" />
          <Music size={24} />
        </div>
        
        <Link href="/" className="group flex items-center gap-3 text-neutral-700 hover:text-white transition-all text-[11px] uppercase tracking-[0.6em] font-black">
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> 
          Return to SUGDDEV
        </Link>
      </div>

    </motion.main>
  );
}