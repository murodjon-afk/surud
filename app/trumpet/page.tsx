"use client";
import React, { useEffect, useState, useCallback, useRef } from 'react';
import { motion } from "framer-motion";
import * as Tone from "tone";
import { ArrowLeft, Play, Square, ListMusic, CheckCircle2 } from "lucide-react";
import Link from "next/link";

const TRUMPET_NOTES = [
  { note: "C4", label: "C", valves: [false, false, false] },
  { note: "D4", label: "D", valves: [true, false, true] },
  { note: "E4", label: "E", valves: [true, true, false] },
  { note: "F4", label: "F", valves: [true, false, false] },
  { note: "G4", label: "G", valves: [false, false, false] },
  { note: "A4", label: "A", valves: [true, true, false] },
  { note: "B4", label: "B", valves: [false, true, false] },
  { note: "C5", label: "C5", valves: [false, false, false] },
];

const PLAYLIST = [
  {
    name: "Classic Fanfare (Extended)",
    data: [
      { n: "C4", d: "4n" }, { n: "G4", d: "4n" }, { n: "C5", d: "2n" }, 
      { n: "G4", d: "8n" }, { n: "A4", d: "8n" }, { n: "G4", d: "4n" },
      { n: "E4", d: "4n" }, { n: "G4", d: "4n" }, { n: "C5", d: "1n" }
    ]
  },
  {
    name: "Samarkand Dawn",
    data: [
      { n: "A4", d: "2n" }, { n: "G4", d: "4n" }, { n: "F4", d: "4n" }, 
      { n: "E4", d: "2n" }, { n: "D4", d: "4n" }, { n: "E4", d: "4n" }, 
      { n: "G4", d: "4n" }, { n: "A4", d: "1n" }
    ]
  },
  {
    name: "Victory Anthem",
    data: [
      { n: "G4", d: "8n" }, { n: "G4", d: "8n" }, { n: "G4", d: "4n" }, 
      { n: "E4", d: "4n" }, { n: "F4", d: "4n" }, { n: "G4", d: "2n" },
      { n: "C5", d: "2n" }, { n: "G4", d: "1n" }
    ]
  }
];

export default function TrumpetFixedStudio() {
  const [activeNote, setActiveNote] = useState<any>(null);
  const [isPlaying, setIsPlaying] = useState<string | null>(null);
  const synthRef = useRef<Tone.PolySynth | null>(null);

  useEffect(() => {
    const trumpetSynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: "sawtooth" },
      envelope: { attack: 0.1, decay: 0.1, sustain: 0.4, release: 0.8 }
    }).toDestination();
    const filter = new Tone.Filter(1600, "lowpass").toDestination();
    trumpetSynth.connect(filter);
    synthRef.current = trumpetSynth;
    return () => { synthRef.current?.dispose(); };
  }, []);

  const playNote = useCallback(async (noteName: string, duration: string) => {
    if (Tone.context.state !== 'running') await Tone.start();
    const noteData = TRUMPET_NOTES.find(n => n.note === noteName);
    if (synthRef.current && noteData) {
      synthRef.current.triggerAttackRelease(noteData.note, duration);
      setActiveNote(noteData);
      const ms = Tone.Time(duration).toMilliseconds();
      setTimeout(() => setActiveNote(null), Math.min(ms, 350));
    }
  }, []);

  const playMelody = async (melody: any) => {
    if (isPlaying) return;
    setIsPlaying(melody.name);
    let timeOffset = 0;
    
    for (const step of melody.data) {
      setTimeout(() => playNote(step.n, step.d), timeOffset);
      timeOffset += Tone.Time(step.d).toMilliseconds() + 80;
    }
    setTimeout(() => setIsPlaying(null), timeOffset + 500);
  };

  return (
    <main className="fixed inset-0 bg-[#020202] flex flex-col items-center justify-center overflow-hidden touch-none select-none p-4">
      
      {/* TOP REPERTOIRE (Пюпитр) */}
      <div className="absolute top-6 w-full max-w-2xl bg-white/5 backdrop-blur-md p-4 rounded-3xl border border-white/10 z-50 flex flex-col items-center gap-3">
        <div className="flex items-center gap-2 text-yellow-600/60 uppercase text-[9px] tracking-[0.4em] font-black">
          <ListMusic size={14} /> Brass Repertoire
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {PLAYLIST.map((m) => (
            <button
              key={m.name}
              onClick={() => playMelody(m)}
              disabled={!!isPlaying}
              className={`px-4 py-2 rounded-full border text-[9px] uppercase tracking-widest transition-all flex items-center gap-2
                ${isPlaying === m.name ? 'border-yellow-400 bg-yellow-400 text-black' : 'border-white/5 bg-white/10 text-white/50 hover:border-yellow-600'}
              `}
            >
              {m.name} {isPlaying === m.name ? <Square size={10} fill="black" /> : <Play size={10} />}
            </button>
          ))}
        </div>
      </div>

      {/* ТЕЛО ТРУБЫ (Центр) */}
      <div className="relative w-full max-w-4xl h-64 flex items-center justify-center scale-75 md:scale-100 mt-12">
        {/* Раструб */}
        <div className="absolute left-4 md:left-20 w-48 h-48 md:w-64 md:h-64 bg-gradient-to-r from-yellow-900 via-yellow-400 to-yellow-950 rounded-full border-4 border-yellow-200/10 shadow-[0_0_80px_rgba(234,179,8,0.2)]" />
        
        {/* Основная трубка */}
        <div className="w-[85%] h-12 md:h-16 bg-gradient-to-b from-yellow-500 via-yellow-300 to-yellow-800 rounded-full shadow-2xl relative flex items-center">
          {/* Клапаны (Valves) */}
          <div className="absolute left-1/2 -translate-x-1/2 -top-20 md:-top-28 flex gap-6 md:gap-10">
            {[0, 1, 2].map((i) => (
              <div key={i} className="relative flex flex-col items-center">
                <div className="w-10 h-28 md:w-16 md:h-40 bg-gradient-to-r from-yellow-600 to-yellow-900 border-x border-white/10 rounded-t-lg" />
                <motion.div
                  animate={{ y: activeNote?.valves[i] ? 20 : 0 }}
                  className="absolute -top-4 md:-top-6 w-8 h-10 md:w-14 md:h-12 rounded-t-xl bg-[radial-gradient(circle_at_50%_0%,_#fff_0%,_#ab6a1f_100%)] shadow-lg"
                />
              </div>
            ))}
          </div>
          {/* Мундштук */}
          <div className="absolute right-0 w-24 md:w-32 h-10 md:h-12 bg-gradient-to-l from-yellow-100 to-yellow-900 rounded-l-full shadow-inner" />
        </div>
      </div>

      {/* КНОПКИ УПРАВЛЕНИЯ (Низ) */}
      <div className="mt-8 grid grid-cols-4 md:grid-cols-8 gap-2 md:gap-4 px-4 z-20 w-full max-w-5xl">
        {TRUMPET_NOTES.map((item) => (
          <motion.button
            key={item.note}
            onPointerDown={() => playNote(item.note, "4n")}
            whileTap={{ scale: 0.95 }}
            className={`h-16 md:h-20 rounded-xl border flex flex-col items-center justify-center transition-all 
              ${activeNote?.note === item.note 
                ? 'bg-yellow-500 border-yellow-200 text-black shadow-[0_0_30px_rgba(234,179,8,0.4)]' 
                : 'bg-white/5 border-white/10 text-white/30 hover:bg-white/10'}`}
          >
            <span className="text-lg md:text-xl font-black italic">{item.label}</span>
          </motion.button>
        ))}
      </div>

      {/* Footer Status */}
      <div className="absolute bottom-8 flex flex-col items-center gap-4">
        <div className={`flex items-center gap-2 text-[8px] uppercase tracking-[0.3em] transition-opacity ${isPlaying ? 'opacity-100 text-yellow-500' : 'opacity-20 text-white'}`}>
          <CheckCircle2 size={10} /> {isPlaying ? `Airflow: Active` : 'Ready to play'}
        </div>
        <Link href="/" className="group flex items-center gap-2 text-neutral-700 hover:text-white transition-colors text-[9px] uppercase tracking-[0.4em]">
          <ArrowLeft size={12} /> Exit Studio
        </Link>
      </div>
    </main>
  );
}