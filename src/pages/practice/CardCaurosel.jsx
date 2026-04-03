// CardCarousel.jsx
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css"; // basic styles
import "swiper/css/navigation";
import "swiper/css/pagination";

import { Navigation, Pagination } from "swiper/modules";

export default function CardCarousel() {
  const cards = [
    { id: 1, title: "Card 1", text: "This is card one." },
    { id: 2, title: "Card 2", text: "This is card two." },
    { id: 3, title: "Card 3", text: "This is card three." },
    { id: 4, title: "Card 4", text: "This is card four." },
    { id: 5, title: "Card 5", text: "This is card five." },
  ];

  return (
    <div className="w-full max-w-3xl mx-auto">
      <Swiper
        modules={[Navigation, Pagination]}
        spaceBetween={20}
        slidesPerView={2}       // number of cards visible
        navigation              // show prev/next arrows
        pagination={{ clickable: true }}
        className="p-5"
      >
        {cards.map((card) => (
          <SwiperSlide key={card.id}>
            <div className="bg-white rounded-xl shadow-md border p-6 h-48 flex flex-col justify-center items-center">
              <h2 className="text-lg font-bold">{card.title}</h2>
              <p className="text-gray-600">{card.text}</p>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
