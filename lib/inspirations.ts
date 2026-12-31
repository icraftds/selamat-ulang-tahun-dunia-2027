import type { Wish } from "./schema";

export type WishDetailData = Omit<Wish, "createdAt" | "contact"> & { createdAt: string | null };
export type WishCardData = Omit<WishDetailData, "goals">;

export const inspirations: WishDetailData[] = [
  {id:"inspiration-family",from:"Aku",to:"Keluargaku",message:"Semoga orang-orang tersayang selalu sehat, bahagia, dan punya banyak waktu bersama.",goals:["Lebih sering berkumpul bersama","Menjaga kesehatan keluarga"],createdAt:null},
  {id:"inspiration-dream",from:"Aku",to:"Diri sendiri",message:"Semoga tahun ini membawa keberanian untuk mulai dan kekuatan untuk terus melangkah.",goals:["Mulai hal yang selama ini ditunda","Rayakan setiap kemajuan kecil"],createdAt:null},
  {id:"inspiration-future",from:"Aku",to:"Diriku di masa depan",message:"Semoga aku lebih sabar pada diriku sendiri dan lebih berani menjalani hidup.",goals:["Luangkan waktu untuk diri sendiri","Berani mencoba hal baru"],createdAt:null},
  {id:"inspiration-friends",from:"Sahabatmu",to:"Teman-teman",message:"Semoga selalu dipertemukan dengan orang-orang baik dan tawa yang tulus.",goals:["Menjaga silaturahmi","Membuat kenangan bersama"],createdAt:null},
  {id:"inspiration-journey",from:"Aku",to:"Kita semua",message:"Semoga setiap langkah kecil membawa kita semakin dekat pada hal-hal yang kita impikan.",goals:["Belajar sesuatu setiap hari","Bersyukur atas perjalanan ini"],createdAt:null},
  {id:"inspiration-world",from:"Seseorang di bumi",to:"Dunia",message:"Semoga tahun ini menjadi tahun yang lebih damai, penuh kasih, dan harapan bagi semua.",goals:["Sebarkan kebaikan","Jaga bumi bersama"],createdAt:null},
];
