"use client";
import React from 'react';
import { motion } from "framer-motion";
import { Piano, Guitar, Music4, ChevronDown, MonitorPlay, CircleDot } from "lucide-react";
// 1. Импортируем Link для навигации
import Link from "next/link";

const TrumpetIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
    <path d="M3 10h11m-11 4h11m2-4v4M17 10c2 0 4-2 4-2v8s-2-2-4-2M7 10v4M11 10v4" />
  </svg>
);

const instruments = [
  { id: 1, name: "Piano", icon: <Piano className="w-8 h-8" />, desc: "Классическое величие и глубина каждой клавиши.", href: "/piano" },
  { id: 2, name: "Trumpet", icon: <TrumpetIcon />, desc: "Яркий, пронзительный звук медных духовых.", href: "/trumpet" },
  { id: 3, name: "Guitar", icon: <Guitar className="w-8 h-8" />, desc: "Энергия струн: от акустики до драйва.", href: "/guitar" },
  { id: 4, name: "Drums", icon: <CircleDot className="w-8 h-8" />, desc: "Ритм и мощь, задающие сердцебиение музыки.", href: "/drums" },
];

export default function MusicProject() {
  const scrollToInstruments = () => {
    const element = document.getElementById('selection');
    element?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main className="bg-[#050505] text-white min-h-screen selection:bg-neutral-700">
      
      {/* NAVBAR */}
      <nav className="fixed top-0 w-full z-50 flex justify-between items-center px-8 py-6 backdrop-blur-md border-b border-white/5 bg-black/20">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
            <Music4 className="text-black w-5 h-5" />
          </div>
          <span className="text-sm font-bold tracking-[0.2em] uppercase">Surud</span>
        </div>
        
        <div className="hidden md:flex items-center gap-10 text-[10px] uppercase tracking-[0.2em] text-neutral-400">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <button onClick={scrollToInstruments} className="hover:text-white transition-colors cursor-pointer">Instruments</button>
          <Link href="/piano" className="hover:text-white transition-colors">Play Piano</Link>
        </div>

        <button className="px-5 py-2 border border-white/10 rounded-full text-[10px] uppercase tracking-widest hover:bg-white hover:text-black transition-all">
          Join Us
        </button>
      </nav>

      {/* SECTION 1: HERO */}
      <section className="relative h-screen w-full flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ 
            backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, rgba(5,5,5,1) 100%), url('https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?q=80&w=2070')` 
          }}
        />
        
        <div className="relative z-10 text-center px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
          >
            <h1 className="text-7xl md:text-[10rem] font-extralight tracking-tighter uppercase mb-4 leading-none italic">
              Pure <span className="font-bold not-italic text-white">Sound</span>
            </h1>
            <p className="max-w-xl mx-auto text-neutral-500 text-lg font-light">
              Откройте для себя совершенство в каждом инструменте.
            </p>
          </motion.div>

          {/* 2. Оборачиваем кнопку в Link для перехода */}
          <Link href="/piano">
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="mt-12 px-10 py-5 bg-white text-black text-xs uppercase tracking-widest font-bold rounded-full"
            >
              Играть на Пианино
            </motion.button>
          </Link>
        </div>

        <motion.div 
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-30"
        >
          <ChevronDown className="w-5 h-5" />
        </motion.div>
      </section>

      {/* SECTION 2: INSTRUMENT SELECTION */}
      <section id="selection" className="relative py-32 px-6 max-w-7xl mx-auto">
        <div className="mb-20">
          <h2 className="text-5xl font-light tracking-tight italic">
            Настройте свой <span className="text-neutral-500 not-italic">резонанс</span>
          </h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {instruments.map((item, index) => (
            // 3. Каждая карточка теперь может быть ссылкой
            <Link href={item.href} key={item.id} className={item.href === "#" ? "pointer-events-none" : ""}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -10, backgroundColor: "rgba(255,255,255,0.05)" }}
                className="group relative p-10 rounded-[2.5rem] border border-white/5 bg-white/[0.02] backdrop-blur-xl overflow-hidden cursor-pointer h-full"
              >
                <div className="relative z-10">
                  <div className="w-16 h-16 mb-8 flex items-center justify-center rounded-2xl bg-white/5 text-neutral-400 group-hover:text-white group-hover:scale-110 transition-all duration-500">
                    {item.icon}
                  </div>
                  
                  <h3 className="text-2xl font-medium mb-3 tracking-tight italic">
                    {item.name}
                  </h3>
                  
                  <p className="text-neutral-500 text-sm leading-relaxed mb-8 font-light">
                    {item.desc}
                  </p>

                  <div className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-white opacity-0 group-hover:opacity-100 transition-opacity">
                    <MonitorPlay className="w-3 h-3" />
                     Open Studio
                  </div>
                </div>
              </motion.div>
            </Link>
          ))}
        </div>
      </section>

      <footer className="py-20 border-t border-white/5 text-center">
        <p className="text-[10px] tracking-[0.5em] text-neutral-800 uppercase italic font-bold">
          Sugdscript &copy; 2026
        </p>
      </footer>
    </main>
  );
}