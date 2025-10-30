"use client";

import React from "react";
import { Carousel, Card } from "@/components/ui/app-carousel";

export default function AppleCardsCarouselDemo() {
  const cards = data.map((card, index) => (
    <Card key={card.src} card={card} index={index} />
  ));

  return (
    <div className="w-full h-full py-20">
      <div className="max-w-7xl mx-auto px-4 mb-12">
        <div className="text-center">
         
          <h2 className="text-3xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-white to-ieee-blue-light bg-clip-text text-transparent">
            What We Present
          </h2>
          <p className="text-gray-300 text-lg max-w-2xl mx-auto">
            Discover the <span className="text-ieee-blue-light font-semibold">powerful features</span> that make IEEE Event Toolbox the <span className="text-ieee-blue-light font-semibold">ultimate platform</span> for event management
          </p>
        </div>
      </div>
      <Carousel items={cards} />
    </div>
  );
}

const DummyContent = () => {
  return (
    <>
      {[...new Array(3).fill(1)].map((_, index) => {
        return (
          <div
            key={"dummy-content" + index}
            className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 p-8 md:p-14 rounded-3xl mb-4 shadow-lg hover:shadow-ieee-blue/10 transition-all duration-300"
          >
            <p className="text-gray-200 text-base md:text-2xl font-sans max-w-3xl mx-auto">
              <span className="font-bold text-white bg-gradient-to-r from-white to-ieee-blue-light bg-clip-text text-transparent">
                The first rule of Apple club is that you boast about Apple club.
              </span>{" "}
              Keep a journal, quickly jot down a grocery list, and take amazing
              class notes. Want to convert those notes to text? No problem.
              <span className="text-ieee-blue-light font-semibold"> Langotiya jeetu ka mara hua yaar</span> is ready to capture every
              thought.
            </p>
            <img
              src="https://assets.aceternity.com/macbook.png"
              alt="Macbook mockup from Aceternity UI"
              height="500"
              width="500"
              className="md:w-1/2 md:h-1/2 h-full w-full mx-auto object-contain"
            />
          </div>
        );
      })}
    </>
  );
};

const data = [
  {
    category: "Event Management",
    title: "Effortless Event Management",
    src: "https://i.ibb.co/KcxjfBgw/img1.jpg",
    content: <DummyContent />,
  },
  {
    category: "Attendee Engagement",
    title: "Boost Attendee Engagement",
    src: "https://i.ibb.co/qYxQ2NQr/486859935-1087629336737550-2021842496674109156-n.jpg",
    content: <DummyContent />,
  },
  {
    category: "Speaker & Schedule Management",
    title: "Speaker & Schedule Control",
    src: "https://i.ibb.co/M5RPT7JB/514879328-1034201015507531-8032984823298811495-n.jpg",
    content: <DummyContent />,
  },

  {
    category: "Seamless Registration",
    title: "Fast, secure attendee sign-up",
    src: "https://i.ibb.co/LDzt2Kk7/495041746-1081920250642713-4966873551416156624-n.jpg",
    content: <DummyContent />,
  },
  {
    category: "Branding & Customization",
    title: "Branded Experiences",
    src: "https://i.ibb.co/ZpfYbwvT/481826517-645083178072683-5415602729519272833-n.jpg",
    content: <DummyContent />,
  },
  {
    category: "Moments That Matter",
    title: "Capture, share the highlights of every event",
    src: "https://i.ibb.co/RkB5zDdK/486508455-1087629236737560-8131640947765421923-n.jpg",
    content: <DummyContent />,
  },
];
