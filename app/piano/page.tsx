"use client";
import React, { useEffect, useState, useCallback, useRef } from 'react';
import { motion } from "framer-motion";
import * as Tone from "tone";
import { ArrowLeft, Music, Play, Square, ListMusic, Volume2 } from "lucide-react";
import Link from "next/link";

const WHITE_KEYS = [
  { note: "C3", char: "Q" }, { note: "D3", char: "W" }, { note: "E3", char: "E" },
  { note: "F3", char: "R" }, { note: "G3", char: "T" }, { note: "A3", char: "Y" },
  { note: "B3", char: "U" }, { note: "C4", char: "A" }, { note: "D4", char: "S" },
  { note: "E4", char: "D" }, { note: "F4", char: "F" }, { note: "G4", char: "G" },
  { note: "A4", char: "H" }, { note: "B4", char: "J" }, { note: "C5", char: "K" },
];

const BLACK_KEYS = [
  { note: "C#3", pos: 1 }, { note: "D#3", pos: 2 },
  { note: "F#3", pos: 4 }, { note: "G#3", pos: 5 }, { note: "A#3", pos: 6 },
  { note: "C#4", pos: 8 }, { note: "D#4", pos: 9 },
  { note: "F#4", pos: 11 }, { note: "G#4", pos: 12 }, { note: "A#4", pos: 13 },
];

const PLAYLIST = [
  {
    name: "Für Elise (Full Theme)",
    bpm: 125,
    data: [
      { n: "E4", d: "8n" }, { n: "D#4", d: "8n" }, { n: "E4", d: "8n" }, { n: "D#4", d: "8n" }, { n: "E4", d: "8n" }, { n: "B3", d: "8n" }, { n: "D4", d: "8n" }, { n: "C4", d: "8n" },
      { n: "A3", d: "4n" }, { n: "C3", d: "8n" }, { n: "E3", d: "8n" }, { n: "A3", d: "8n" }, { n: "B3", d: "4n" }, { n: "E3", d: "8n" }, { n: "G#3", d: "8n" }, { n: "B3", d: "8n" },
      { n: "C4", d: "4n" }, { n: "E3", d: "8n" }, { n: "E4", d: "8n" }, { n: "D#4", d: "8n" }, { n: "E4", d: "8n" }, { n: "D#4", d: "8n" }, { n: "E4", d: "8n" }, { n: "B3", d: "8n" },
      { n: "D4", d: "8n" }, { n: "C4", d: "8n" }, { n: "A3", d: "4n" }
    ]
  },
  {
    name: "Interstellar (Long)",
    bpm: 95,
    data: [
      { n: "A4", d: "4n" }, { n: "E4", d: "4n" }, { n: "A4", d: "4n" }, { n: "E4", d: "4n" },
      { n: "B4", d: "4n" }, { n: "E4", d: "4n" }, { n: "B4", d: "4n" }, { n: "E4", d: "4n" },
      { n: "C5", d: "4n" }, { n: "E4", d: "4n" }, { n: "C5", d: "4n" }, { n: "E4", d: "4n" },
      { n: "B4", d: "4n" }, { n: "E4", d: "4n" }, { n: "B4", d: "4n" }, { n: "E4", d: "4n" },
    ]
  },
  {
    name: "Moonlight Sonata",
    bpm: 60,
    data: [
      { n: "G#3", d: "4n" }, { n: "C#3", d: "4n" }, { n: "E3", d: "4n" },
      { n: "G#3", d: "4n" }, { n: "C#3", d: "4n" }, { n: "E3", d: "4n" },
      { n: "A3", d: "4n" }, { n: "C#3", d: "4n" }, { n: "F#3", d: "4n" },
      { n: "G#3", d: "2n" }
    ]
  }
];

export default function PianoConcertHall() {
  const [activeNotes, setActiveNotes] = useState<Set<string>>(new Set());
  const [isLoaded, setIsLoaded] = useState(false);
  const [isPlaying, setIsPlaying] = useState<string | null>(null);
  const samplerRef = useRef<Tone.Sampler | null>(null);

  useEffect(() => {
    samplerRef.current = new Tone.Sampler({
      urls: { C3: "C3.mp3", C4: "C4.mp3", C5: "C5.mp3" },
      volume: 10,
      baseUrl: "https://tonejs.github.io/audio/salamander/",
      onload: () => setIsLoaded(true)
    }).toDestination();
    
    const reverb = new Tone.Reverb(3).toDestination();
    samplerRef.current.connect(reverb);
  }, []);

  const playNote = useCallback(async (note: string, duration = "4n") => {
    if (Tone.context.state !== 'running') await Tone.start();
    if (samplerRef.current && isLoaded) {
      samplerRef.current.triggerAttackRelease(note, duration);
      setActiveNotes(prev => new Set(prev).add(note));
      
      const timeout = Tone.Time(duration).toMilliseconds();
      setTimeout(() => setActiveNotes(prev => {
        const next = new Set(prev);
        next.delete(note);
        return next;
      }), Math.min(timeout, 400));
    }
  }, [isLoaded]);

  const playMelody = async (melody: any) => {
    if (isPlaying || !isLoaded) return;
    setIsPlaying(melody.name);
    
    let timeOffset = 0;
    for (const step of melody.data) {
      const noteDuration = Tone.Time(step.d).toMilliseconds();
      setTimeout(() => playNote(step.n, step.d), timeOffset);
      timeOffset += (noteDuration * (120 / melody.bpm));
    }
    
    setTimeout(() => setIsPlaying(null), timeOffset + 1000);
  };

  return (
    <main className="fixed inset-0 bg-[#030303] flex flex-col items-center justify-center p-4 overflow-hidden touch-none select-none font-sans">
      
      <div className="w-full max-w-[1700px] flex flex-col items-center">
        
        {/* TOP REPERTOIRE BLOCK (Пюпитр) */}
        <div className="w-full max-w-4xl bg-[#0a0a0a] p-4 rounded-t-3xl border-t border-x border-white/5 flex flex-col items-center gap-4 shadow-2xl relative z-10">
          <div className="flex items-center gap-3 text-white/30 uppercase text-[9px] tracking-[0.4em] font-black">
            <ListMusic size={14} /> Sugdscript Repertoire
          </div>
          
          <div className="flex flex-wrap justify-center gap-2">
            {PLAYLIST.map((m) => (
              <button
                key={m.name}
                onClick={() => playMelody(m)}
                disabled={!!isPlaying}
                className={`px-4 py-2 rounded-full border text-[9px] uppercase tracking-[0.2em] transition-all flex items-center gap-3
                  ${isPlaying === m.name 
                    ? 'border-amber-500 bg-amber-500 text-black shadow-lg shadow-amber-500/20' 
                    : 'border-white/10 bg-white/5 text-white/50 hover:border-white/30 hover:text-white'}
                `}
              >
                {m.name} 
                {isPlaying === m.name ? <Square size={10} fill="black" /> : <Play size={10} fill="currentColor" />}
              </button>
            ))}
          </div>
        </div>

        {/* Piano Case Top */}
        <div className="w-full h-12 md:h-16 bg-gradient-to-b from-[#1a1a1a] to-black border-t border-white/10 relative overflow-hidden shadow-2xl">
           <div className="absolute inset-0 flex items-center justify-center opacity-10">
              <span className="text-white text-[10px] tracking-[2.5em] uppercase font-black italic">Concert Grand Performance</span>
           </div>
           <div className="absolute bottom-0 w-full h-[4px] bg-red-900 shadow-[0_-2px_10px_rgba(255,0,0,0.5)]" />
        </div>

        {/* Keyboard Container */}
        <div className="relative w-full flex bg-[#050505] p-2 md:p-4 rounded-b-[3rem] border-b-[16px] md:border-b-[24px] border-neutral-900 shadow-[0_40px_80px_rgba(0,0,0,0.9)]">
          
          {WHITE_KEYS.map((item) => (
            <motion.div
              key={item.note}
              onPointerDown={() => playNote(item.note)}
              animate={{ 
                y: activeNotes.has(item.note) ? 12 : 0,
                backgroundColor: activeNotes.has(item.note) ? "#e5e5e5" : "#ffffff",
                boxShadow: activeNotes.has(item.note) ? "inset 0 8px 20px rgba(0,0,0,0.1)" : "none"
              }}
              className="flex-1 h-[280px] md:h-[500px] border-x-[0.5px] border-neutral-200 rounded-b-xl border-b-[8px] md:border-b-[15px] border-neutral-300 cursor-pointer flex items-end justify-center pb-8"
            >
              <span className="hidden md:block text-[10px] font-bold text-neutral-300 uppercase">{item.char}</span>
            </motion.div>
          ))}

          {BLACK_KEYS.map((item) => (
            <motion.div
              key={item.note}
              onPointerDown={(e) => { e.stopPropagation(); playNote(item.note); }}
              animate={{ 
                y: activeNotes.has(item.note) ? 8 : 0,
                filter: activeNotes.has(item.note) ? "brightness(1.5)" : "brightness(1)"
              }}
              style={{
                left: `calc(${item.pos * (100 / WHITE_KEYS.length)}%)`,
                transform: 'translateX(-50%)',
              }}
              className="absolute top-0 z-30 w-[28px] h-[160px] md:w-[60px] md:h-[320px] rounded-b-lg bg-gradient-to-b from-[#333] via-[#111] to-black border-x border-b border-white/5 shadow-2xl cursor-pointer active:scale-95 transition-transform"
            />
          ))}
        </div>
      </div>

      {/* Bottom Nav */}
      <div className="mt-12 flex flex-col items-center gap-6">
        <Link href="/" className="group flex items-center gap-4 text-neutral-600 hover:text-white transition-all">
          <div className="h-px w-8 bg-neutral-800 group-hover:w-12 transition-all" />
          <span className="text-[10px] uppercase tracking-[0.5em]"><ArrowLeft size={12} className="inline mr-2" /> Exit Studio</span>
          <div className="h-px w-8 bg-neutral-800 group-hover:w-12 transition-all" />
        </Link>
        <div className="flex items-center gap-4 opacity-20">
           <Volume2 size={16} className="text-white" />
           <div className="w-32 h-[1px] bg-white" />
        </div>
      </div>

    </main>
  );
}