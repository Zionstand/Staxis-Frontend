// import { WHATSAPP_LINK } from "@/constants";
// import { Button } from "./ui/button";
// import { ArrowRight, MessageSquare } from "lucide-react";

// export const FinalCTA = () => (
//   <section className="py-16 md:pt-24 pb-10 bg-[#020817] relative overflow-hidden">
//     {/* 1. THE WINE GLOW - Changed from blue to primary/red */}
//     <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/20 blur-[120px] rounded-full opacity-50" />

//     <div className="container relative z-10 text-center">
//       <h2 className="text-4xl md:text-7xl font-bold text-white mb-6 tracking-tight">
//         Protect Your Website <br />
//         <span className="text-primary drop-shadow-[0_0_15px_rgba(136,8,8,0.5)]">
//           Today.
//         </span>
//       </h2>

//       <p className="text-slate-400 mb-10 max-w-xl mx-auto text-lg leading-relaxed">
//         Join 200+ businesses who trust Zionstand with their online presence.
//         Professional management starts in minutes.
//       </p>

//       <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
//         {/* Primary Action */}
//         <Button>
//           View Plans <ArrowRight />
//         </Button>

//         {/* Secondary Action */}
//         <Button
//           variant="outline"
//           className="border-slate-800 bg-slate-900/40 text-white hover:bg-slate-800 backdrop-blur-sm transition-all"
//           asChild
//         >
//           <a target="_blank" href={WHATSAPP_LINK}>
//             <MessageSquare /> Talk to an Expert
//           </a>
//         </Button>
//       </div>

//       {/* Trust Badge / Micro-copy */}
//       <p className="mt-8 text-slate-500 text-sm">
//         No long-term contracts. Cancel or upgrade anytime.
//       </p>
//     </div>
//   </section>
// );

import { WHATSAPP_LINK } from "@/constants";
import { Button } from "../../../../components/ui/button";
import { ArrowRight, MessageSquare } from "lucide-react";

export const FinalCTA = () => (
  <section className="py-16 md:pt-24 pb-10 bg-[#0d0203] relative overflow-hidden">
    {/* Wine glow */}
    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/25 blur-[120px] rounded-full opacity-60" />
    <div className="absolute top-0 right-1/4 w-[400px] h-[300px] bg-[#8b0000]/10 blur-[100px] rounded-full" />

    <div className="container relative z-10 text-center">
      <h2 className="text-4xl md:text-7xl font-bold text-white mb-6 tracking-tight">
        Your Infrastructure.<br />
        <span className="text-white drop-shadow-[0_0_20px_rgba(200,20,20,0.8)]">
          Fully Managed.
        </span>
      </h2>
      <p className="text-white mb-10 max-w-xl mx-auto text-lg leading-relaxed">
        Join 100+ businesses that trust STAXIS to manage their IT infrastructure,
        Microsoft 365 environments, and data operations — so they never have to think about it.
      </p>
      <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
        <Button>
          View Plans <ArrowRight />
        </Button>
        <Button
          variant="outline"
          className="border-[#3d1010] bg-[#1a0505]/60 text-white hover:bg-[#2a0808] backdrop-blur-sm transition-all"
          asChild
        >
          <a target="_blank" href={WHATSAPP_LINK}>
            <MessageSquare /> Talk to an Expert
          </a>
        </Button>
      </div>
      <p className="mt-8 text-white text-sm">
        No long-term contracts. Cancel or upgrade anytime.
      </p>
    </div>
  </section>
);
