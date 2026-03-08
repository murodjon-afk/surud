"use client";
import React, { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import * as Tone from "tone";
import { ArrowLeft, Play, Square, Music2, Flame, Layers } from "lucide-react";
import Link from "next/link";

const STRINGS = [
  { note: "E4", label: "E (High)", thickness: 1 },
  { note: "B3", label: "B", thickness: 1.2 },
  { note: "G3", label: "G", thickness: 1.5 },
  { note: "D3", label: "D", thickness: 2 },
  { note: "A2", label: "A", thickness: 2.5 },
  { note: "E2", label: "E (Low)", thickness: 3 }
];

const CHORDS = [
  { name: "Am", notes: ["A2", "E3", "A3", "C4", "E4"] },
  { name: "E", notes: ["E2", "B2", "E3", "G#3", "B3", "E4"] },
  { name: "Dm", notes: ["D3", "A3", "D4", "F4"] },
  { name: "G", notes: ["G2", "B2", "D3", "G3", "B3", "G4"] }
];

const PLAYLIST = [
  {
    name: "💃 Grand Flamenco Party",
    data: [
      { n: "A2", d: "8n" }, { n: "E3", d: "16n" }, { n: "A3", d: "16n" }, { n: "C4", d: "8n" },
      { n: "B3", d: "8n" }, { n: "A3", d: "8n" }, { n: "G3", d: "8n" }, { n: "E3", d: "4n" },
      { n: "E2", d: "8n" }, { n: "G3", d: "16n" }, { n: "B3", d: "16n" }, { n: "E4", d: "8n" },
      { n: "D4", d: "8n" }, { n: "C4", d: "8n" }, { n: "B3", d: "8n" }, { n: "E2", d: "4n" },
      { n: "F3", d: "4n" }, { n: "A3", d: "4n" }, { n: "G3", d: "8n" }, { n: "F3", d: "8n" }, 
      { n: "E3", d: "4n" }, { n: "E2", d: "8n" }, { n: "B2", d: "8n" }, { n: "E3", d: "2n" }
    ]
  },
  {
    name: "🎸 Asturias Legend",
    data: [
      { n: "E2", d: "16n" }, { n: "B3", d: "16n" }, { n: "E2", d: "16n" }, { n: "B3", d: "16n" },
      { n: "E2", d: "16n" }, { n: "C4", d: "16n" }, { n: "E2", d: "16n" }, { n: "C4", d: "16n" },
      { n: "E2", d: "16n" }, { n: "D4", d: "16n" }, { n: "E2", d: "16n" }, { n: "D4", d: "16n" },
      { n: "E2", d: "16n" }, { n: "C4", d: "16n" }, { n: "E2", d: "16n" }, { n: "B3", d: "16n" },
      { n: "A2", d: "16n" }, { n: "E3", d: "16n" }, { n: "A2", d: "16n" }, { n: "E3", d: "16n" },
      { n: "A2", d: "16n" }, { n: "F3", d: "16n" }, { n: "A2", d: "16n" }, { n: "E3", d: "8n" }
    ]
  },
  {
    name: "🔥 Gypsy Fire",
    data: [
      { n: "E2", d: "4n" }, { n: "E2", d: "8n" }, { n: "F2", d: "8n" }, { n: "G2", d: "4n" },
      { n: "F2", d: "4n" }, { n: "E2", d: "4n" }, { n: "B2", d: "8n" }, { n: "A2", d: "8n" },
      { n: "G2", d: "4n" }, { n: "F2", d: "4n" }, { n: "E2", d: "2n" },
      { n: "E2", d: "8n" }, { n: "G2", d: "8n" }, { n: "B2", d: "8n" }, { n: "E3", d: "4n" }
    ]
  }
];

export default function UltimateGuitar() {
  const [activeStrings, setActiveStrings] = useState<string[]>([]);
  const [isPlaying, setIsPlaying] = useState<string | null>(null);
  const voicesRef = useRef<{ [key: string]: Tone.PluckSynth }>({});

  useEffect(() => {
    const reverb = new Tone.Reverb({ decay: 3, wet: 0.35 }).toDestination();
    const filter = new Tone.Filter(2200, "lowpass").connect(reverb);

    // Инициализация всех возможных нот
    const allNotes = [...STRINGS.map(s => s.note), "C3", "C4", "E3", "F2", "G2", "B2", "D4", "F3", "A3", "G3", "G#3", "D3", "F4", "G4"];
    
    allNotes.forEach(n => {
      voicesRef.current[n] = new Tone.PluckSynth({
        attackNoise: 2,
        dampening: 3500,
        resonance: 0.98
      }).connect(filter);
    });

    return () => {
      Object.values(voicesRef.current).forEach(v => v.dispose());
      reverb.dispose();
      filter.dispose();
    };
  }, []);

  const playNote = useCallback(async (note: string) => {
    if (Tone.context.state !== 'running') await Tone.start();
    const voice = voicesRef.current[note];
    if (voice) {
      voice.triggerAttack(note);
      setActiveStrings(prev => [...prev, note]);
      setTimeout(() => setActiveStrings(prev => prev.filter(n => n !== note)), 150);
    }
  }, []);

  const playChord = async (notes: string[]) => {
    notes.forEach((n, i) => {
      setTimeout(() => playNote(n), i * 35);
    });
  };

  const playMelody = async (melody: any) => {
    if (isPlaying) return;
    setIsPlaying(melody.name);
    let timeOffset = 0;
    // Повторяем мелодию 3 раза для длительности
    const longData = [...melody.data, ...melody.data, ...melody.data];
    
    for (const step of longData) {
      setTimeout(() => playNote(step.n), timeOffset);
      timeOffset += Tone.Time(step.d).toMilliseconds() * 0.9;
    }
    setTimeout(() => setIsPlaying(null), timeOffset + 1000);
  };

  return (
    <main className="fixed inset-0 bg-[#040404] flex flex-col items-center justify-between py-6 px-4 overflow-hidden touch-none select-none">
      
      {/* Плейлист - Адаптивный */}
      <div className="w-full max-w-2xl bg-white/5 backdrop-blur-2xl p-4 md:p-6 rounded-[2rem] border border-white/10 z-50 shadow-2xl">
        <div className="flex items-center justify-center gap-2 mb-4 text-orange-500/50 uppercase text-[8px] md:text-[10px] tracking-[0.4em] font-black">
          <Flame size={14} /> Long Spanish Repertoire
        </div>
        <div className="flex flex-col md:flex-row gap-2">
          {PLAYLIST.map((m) => (
            <button
              key={m.name}
              onClick={() => playMelody(m)}
              className={`flex-1 py-2 md:py-3 rounded-xl border text-[9px] md:text-[10px] uppercase tracking-tighter transition-all flex items-center justify-center gap-2
                ${isPlaying === m.name ? 'border-orange-500 bg-orange-500 text-black shadow-lg' : 'border-white/5 bg-white/5 text-white/40 hover:text-white'}
              `}
            >
              {m.name} {isPlaying === m.name ? <Square size={10} fill="black" /> : <Play size={10} fill="currentColor" />}
            </button>
          ))}
        </div>
      </div>

      {/* КОРПУС ГИТАРЫ - Центрирование и Адаптивность */}
      <div className="w-full max-w-4xl relative flex flex-col items-center flex-grow justify-center py-10 md:py-20">
        <div className="absolute w-40 h-40 md:w-64 md:h-64 rounded-full bg-black shadow-[inset_0_0_80px_rgba(0,0,0,1)] border-[10px] md:border-[16px] border-[#1a120b] -z-10" />
        
        <div className="w-full h-64 md:h-[450px] flex flex-col justify-between py-8">
          {STRINGS.map((str) => (
            <div 
              key={str.note} 
              className="relative w-full h-8 md:h-12 flex items-center cursor-pointer group"
              onPointerDown={() => playNote(str.note)}
            >
              <motion.div 
                animate={activeStrings.includes(str.note) ? {
                  y: [0, -3, 3, -1, 1, 0],
                  opacity: 1,
                  backgroundColor: "#fff"
                } : { y: 0, opacity: 0.3, backgroundColor: "#ccc" }}
                transition={{ duration: 0.2 }}
                style={{ height: `${str.thickness}px` }}
                className="w-full shadow-[0_0_15px_rgba(255,255,255,0.1)]"
              />
              <span className="absolute left-4 md:left-10 text-[6px] md:text-[8px] text-orange-500/20 font-bold uppercase tracking-[0.3em]">{str.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ПАНЕЛЬ АККОРДОВ - Адаптивная сетка */}
      <div className="w-full max-w-2xl flex flex-col items-center gap-4 mb-2">
        <div className="flex items-center gap-2 text-white/20 uppercase text-[8px] tracking-[0.3em]">
          <Layers size={10} /> Fast Chord Strum
        </div>
        <div className="grid grid-cols-4 gap-2 md:gap-4 w-full px-2">
          {CHORDS.map(chord => (
            <button
              key={chord.name}
              onPointerDown={() => playChord(chord.notes)}
              className="h-12 md:h-16 rounded-xl border border-white/5 bg-white/5 hover:bg-orange-600 hover:text-black transition-all flex items-center justify-center"
            >
              <span className="text-sm md:text-xl font-black italic tracking-tighter">{chord.name}</span>
            </button>
          ))}
        </div>

        <Link href="/" className="mt-4 flex items-center gap-2 text-neutral-700 hover:text-white transition-all text-[8px] md:text-[10px] uppercase tracking-[0.5em]">
          <ArrowLeft size={12} /> Exit Studio
        </Link>
      </div>

      {/* Внутренние стили для медиа-запросов (скрытие лишнего на очень маленьких экранах) */}
      <style jsx>{`
        @media (max-width: 400px) {
          .grid-cols-4 { grid-template-cols: repeat(2, minmax(0, 1fr)); }
          .h-64 { height: 200px; }
        }
      `}</style>
    </main>
  );
}