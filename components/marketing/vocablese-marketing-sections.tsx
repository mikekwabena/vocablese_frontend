// import Image from "next/image";
// import type { ReactNode } from "react";

// export type MarketingSectionProps = {
//   /** Existing transparent phone group asset, containing all three phones. */
//   phoneImageSrc?: string;
//   phoneImageAlt?: string;
//   googlePlayHref?: string;
//   appStoreHref?: string;
//   /** Local, official store badge assets. Text buttons are used when omitted. */
//   googlePlayBadgeSrc?: string;
//   appStoreBadgeSrc?: string;
//   className?: string;
// };

// function StoreButton({ href, badge, store }: {
//   href?: string;
//   badge?: string;
//   store: "Google Play" | "App Store";
// }) {
//   const label = href ? `Download on ${store}` : `${store} — coming soon`;
//   const content = badge ? (
//     <span className="relative block h-12 w-40">
//       <Image src={badge} alt={label} fill sizes="160px" className="object-contain" />
//     </span>
//   ) : (
//     <span className="flex min-h-12 w-40 flex-col justify-center rounded-lg border border-white/20 bg-black px-4 py-2 text-left text-white">
//       <span className="text-[10px] leading-tight">{href ? "Download on" : "Coming soon on"}</span>
//       <span className="text-lg font-extrabold leading-tight">{store}</span>
//     </span>
//   );
//   return href ? (
//     <a href={href} aria-label={label} className="rounded-lg transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current motion-reduce:transform-none">
//       {content}
//     </a>
//   ) : <span aria-label={label}>{content}</span>;
// }

// function StoreButtons({ props, centered = false }: {
//   props: MarketingSectionProps;
//   centered?: boolean;
// }) {
//   return (
//     <div className={`flex flex-wrap gap-3 ${centered ? "justify-center" : "justify-center lg:justify-start"}`}>
//       <StoreButton store="Google Play" href={props.googlePlayHref} badge={props.googlePlayBadgeSrc} />
//       <StoreButton store="App Store" href={props.appStoreHref} badge={props.appStoreBadgeSrc} />
//     </div>
//   );
// }

// function Phones({ props, className = "" }: {
//   props: MarketingSectionProps;
//   className?: string;
// }) {
//   return (
//     <div className={`relative aspect-square w-full min-w-0 ${className}`}>
//       <Image
//         src={props.phoneImageSrc ?? "/images/mobile-preview_v2.svg.svg"}
//         alt={props.phoneImageAlt ?? "Vocablese mobile app showing vocabulary matching and learning modes"}
//         fill
//         sizes="(min-width: 1280px) 640px, (min-width: 1024px) 50vw, 92vw"
//         className="object-contain drop-shadow-[0_24px_24px_rgba(32,1,98,0.16)]"
//       />
//     </div>
//   );
// }

// function Tile({ children, className }: { children: ReactNode; className: string }) {
//   return (
//     <div aria-hidden="true" className={`pointer-events-none absolute hidden items-center justify-center rounded-2xl border border-white/70 bg-white px-5 py-4 text-xl font-black text-[#200162] shadow-lg sm:flex ${className}`}>
//       {children}
//     </div>
//   );
// }

// /** Option 2: pale lavender split layout. */
// export function MarketingSplitSection(props: MarketingSectionProps) {
//   return (
//     <section aria-label="Learn on the go" className={`relative isolate overflow-hidden bg-[#f1ebff] text-[#200162] ${props.className ?? ""}`}>
//       <div className="mx-auto grid w-full max-w-[1320px] items-center gap-8 px-6 py-16 sm:px-10 lg:grid-cols-2 lg:gap-12 lg:py-24">
//         <div className="relative z-10 text-center lg:text-left">
//           <h2 className="text-4xl font-black leading-[1.12] tracking-tight sm:text-5xl xl:text-6xl">
//             Learn at your pace
//             <span className="mt-3 block"><span className="box-decoration-clone rounded-2xl bg-[#ffe77a] px-2 py-1">anytime, anywhere.</span></span>
//           </h2>
//           <p className="mx-auto mb-8 mt-7 max-w-md text-lg font-semibold text-[#70618f] lg:mx-0 sm:text-xl">Build your vocabulary. Play your way.</p>
//           <StoreButtons props={props} />
//         </div>
//         <div className="relative mx-auto w-full max-w-[640px]">
//           <div aria-hidden="true" className="absolute inset-x-0 inset-y-[8%] rounded-full bg-[#dfd1fc]" />
//           <Phones props={props} />
//           <Tile className="left-0 top-[8%] -rotate-12">Hello!</Tile>
//           <Tile className="bottom-[9%] right-0 rotate-12">Hola!</Tile>
//           <span aria-hidden="true" className="absolute right-[6%] top-[9%] text-5xl text-[#f6c83d]">✦</span>
//         </div>
//       </div>
//     </section>
//   );
// }

// function Clouds() {
//   return (
//     <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-24 sm:h-32">
//       <div className="absolute inset-x-0 bottom-0 h-10 bg-white" />
//       {[-15, 8, 32, 56, 80].map((left, i) => (
//         <div key={left} className="absolute bottom-0 h-full w-[40%] rounded-[50%] bg-white" style={{ left: `${left}%`, transform: `translateY(${i % 2 ? 18 : 0}%)` }} />
//       ))}
//     </div>
//   );
// }

// /** Option 3: centered phones rising above a cloud stage. */
// export function MarketingCloudSection(props: MarketingSectionProps) {
//   return (
//     <section aria-label="Learn anywhere with Vocablese" className={`relative isolate overflow-hidden bg-[#eae0ff] text-[#200162] ${props.className ?? ""}`}>
//       <div className="relative mx-auto max-w-[1320px] px-6 pt-16 sm:px-10 lg:pt-20">
//         <div className="relative z-30 text-center">
//           <h2 className="text-4xl font-black leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">
//             Learn at your pace
//             <span className="mt-2 block text-[#8551da]">anytime, anywhere.</span>
//           </h2>
//           <div className="mt-7"><StoreButtons props={props} centered /></div>
//         </div>
//         <div className="relative mx-auto mt-8 w-full max-w-[700px] pb-12 sm:pb-16">
//           <div aria-hidden="true" className="absolute inset-x-[-6%] bottom-[4%] aspect-square rounded-full bg-[#fff0b2]" />
//           <Phones props={props} className="relative z-10" />
//           <span aria-hidden="true" className="absolute -left-4 top-[30%] z-10 text-5xl text-[#ffd859]">✦</span>
//           <span aria-hidden="true" className="absolute -right-2 top-[45%] z-10 text-4xl text-[#ffd859]">✦</span>
//         </div>
//       </div>
//       <div aria-hidden="true" className="pointer-events-none absolute left-[4%] top-[40%] hidden h-16 w-36 rounded-full bg-[#d4baf8] lg:block" />
//       <div aria-hidden="true" className="pointer-events-none absolute right-[4%] top-[44%] hidden h-20 w-44 rounded-full bg-[#d4baf8] lg:block" />
//       <Clouds />
//     </section>
//   );
// }

// const features = [
//   { symbol: "▣", title: "Card Matcher", body: "Match words and meanings.", position: "lg:-left-4 lg:top-0 lg:-rotate-6" },
//   { symbol: "▤", title: "Word Stacker", body: "Build vocabulary one card at a time.", position: "lg:-right-4 lg:top-[15%] lg:rotate-6" },
//   { symbol: "↻", title: "Train & Review", body: "Revisit words. Keep them fresh.", position: "lg:bottom-0 lg:right-0 lg:-rotate-6" },
// ];

// /** Option 4: deep purple spotlight with feature callouts. */
// export function MarketingSpotlightSection(props: MarketingSectionProps) {
//   return (
//     <section aria-label="Discover Vocablese learning modes" className={`relative isolate overflow-hidden bg-[#200162] text-white ${props.className ?? ""}`}>
//       <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_55%,#7137cb_0%,transparent_65%)]" />
//       <div className="relative mx-auto grid w-full max-w-[1400px] items-center gap-12 px-6 py-16 sm:px-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8 lg:py-24">
//         <div className="relative z-20 text-center lg:text-left">
//           <h2 className="text-4xl font-black leading-[1.12] tracking-tight sm:text-5xl xl:text-6xl">
//             Learn at your pace
//             <span className="mt-3 block text-[#ffe477]">anytime, anywhere.</span>
//           </h2>
//           <div className="mt-8"><StoreButtons props={props} /></div>
//         </div>
//         <div className="relative mx-auto w-full max-w-[680px] lg:py-12">
//           <div aria-hidden="true" className="pointer-events-none absolute inset-x-[-8%] inset-y-[15%] rotate-[-20deg] rounded-[50%] border-2 border-[#b787ff]/40" />
//           <Phones props={props} className="relative z-10" />
//           <span aria-hidden="true" className="absolute right-[6%] top-[6%] text-5xl text-[#ffe477]">✦</span>
//           <span aria-hidden="true" className="absolute bottom-[18%] left-0 text-4xl text-[#ffe477]">✦</span>
//           <ul className="relative z-20 mt-5 grid gap-3 sm:grid-cols-3 lg:static lg:mt-0 lg:block">
//             {features.map((feature) => (
//               <li key={feature.title} className={`flex items-center gap-3 rounded-2xl border border-white/25 bg-[#5226a3]/90 px-4 py-3 shadow-xl lg:absolute lg:max-w-[230px] ${feature.position}`}>
//                 <span aria-hidden="true" className="text-3xl font-bold text-[#ffe477]">{feature.symbol}</span>
//                 <div><p className="text-sm font-extrabold">{feature.title}</p><p className="mt-1 text-xs leading-relaxed text-[#e7d8ff]">{feature.body}</p></div>
//               </li>
//             ))}
//           </ul>
//         </div>
//       </div>
//     </section>
//   );
// }
