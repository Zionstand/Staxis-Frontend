// import React from "react";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
// import {
//   Shield,
//   Clock,
//   BarChart3,
//   MessageCircle,
//   ArrowRight,
// } from "lucide-react";
// import { WHATSAPP_LINK } from "@/constants";

// export const Hero = () => {
//   return (
//     <section className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-[#020817] py-16">
//       {/* 1. THE IMAGE LAYER */}
//       <div
//         className="absolute inset-0 z-0 opacity-40"
//         style={{
//           backgroundImage: 'url("/assets/images/hero-bg.png")',
//           backgroundSize: "cover",
//           backgroundPosition: "center",
//           backgroundRepeat: "no-repeat",
//         }}
//       />

//       {/* 2. THE GRADIENT OVERLAYS */}
//       <div className="absolute inset-0 z-[1] bg-gradient-to-b from-[#020817] via-transparent to-[#020817]" />
//       <div className="absolute inset-0 z-[1] bg-gradient-to-r from-[#020817] via-transparent to-[#020817]" />

//       {/* 3. THE CENTER GLOW (Changed from blue to red) */}
//       <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-primary/20 blur-[120px] rounded-full z-[2]" />

//       {/* CONTENT LAYER */}
//       <div className="container relative z-10 text-center">
//         <div className="flex justify-center mb-6">
//           <Badge
//             variant="outline"
//             className="bg-primary/10 text-white border-primary/30 px-4 py-1 rounded-full backdrop-blur-sm"
//           >
//             <span className="relative flex h-2 w-2 mr-2">
//               <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
//               <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
//             </span>
//             Zionstand Digital Technologies — Website Care+™
//           </Badge>
//         </div>

//         <h1 className="text-4xl md:text-7xl font-bold tracking-tight text-white mb-6">
//           Beyond Building. <br />
//           <span className="text-red-600">Total Performance.</span>
//         </h1>

//         <p className="max-w-2xl mx-auto text-slate-300 text-lg md:text-xl mb-10 leading-relaxed">
//           Subscription-based website management, business IT support, data
//           intelligence, and AI optimization — for Nigerian businesses that can't
//           afford to stand still.
//         </p>

//         <div className="flex flex-col sm:flex-row items-center justify-center gap-2 mb-10">
//           <Button size="lg" className="w-full md:w-auto">
//             View Plans <ArrowRight />
//           </Button>
//           <Button
//             size="lg"
//             asChild
//             variant="outline"
//             className="border-slate-700 bg-slate-900/40 text-white hover:bg-slate-800 backdrop-blur-sm w-full md:w-auto hover:text-white transition-colors"
//           >
//             <a target="_blank" href={WHATSAPP_LINK}>
//               <MessageCircle /> Chat on WhatsApp
//             </a>
//           </Button>
//         </div>

//         {/* Stats Row */}
//         <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto border-t border-slate-800/60 pt-6">
//           <div className="flex items-center justify-center gap-3 group">
//             <div className="p-2 rounded-lg bg-primary/10 border border-primary/20 group-hover:border-primary/50 transition-colors">
//               <Shield className="h-5 w-5 text-primary" />
//             </div>
//             <div className="text-left">
//               <div className="text-white font-bold">99.9%</div>
//               <div className="text-gray-200 text-sm">Uptime Guarantee</div>
//             </div>
//           </div>

//           <div className="flex items-center justify-center gap-3 group">
//             <div className="p-2 rounded-lg bg-primary/10 border border-primary/20 group-hover:border-primary/50 transition-colors">
//               <Clock className="h-5 w-5 text-primary" />
//             </div>
//             <div className="text-left">
//               <div className="text-white font-bold">&lt; 2hrs</div>
//               <div className="text-gray-200 text-sm">Avg Response Time</div>
//             </div>
//           </div>

//           <div className="flex items-center justify-center gap-3 group">
//             <div className="p-2 rounded-lg bg-primary/10 border border-primary/20 group-hover:border-primary/50 transition-colors">
//               <BarChart3 className="h-5 w-5 text-primary" />
//             </div>
//             <div className="text-left">
//               <div className="text-white font-bold">200+</div>
//               <div className="text-gray-200 text-sm">Sites Managed</div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// };

import React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Shield,
  Clock,
  BarChart3,
  MessageCircle,
  ArrowRight,
} from "lucide-react";
import { WHATSAPP_LINK } from "@/constants";

export const Hero = () => {
  return (
    <section className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-[#0d0203] py-16">
      {/* 1. THE IMAGE LAYER */}
      <div
        className="absolute inset-0 z-0 opacity-40"
        style={{
          backgroundImage: 'url("/assets/images/hero-bg.png")',
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      />

      {/* 2. THE GRADIENT OVERLAYS — wine instead of navy */}
      <div className="absolute inset-0 z-[1] bg-gradient-to-b from-[#0d0203] via-transparent to-[#0d0203]" />
      <div className="absolute inset-0 z-[1] bg-gradient-to-r from-[#0d0203] via-transparent to-[#0d0203]" />

      {/* 3. THE CENTER GLOW */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-primary/20 blur-[120px] rounded-full z-[2]" />

      {/* CONTENT LAYER */}
      <div className="container relative z-10 text-center">
        <div className="flex justify-center mb-6">
          <Badge
            variant="outline"
            className="bg-primary/10 text-white border-primary/30 px-4 py-1 rounded-full backdrop-blur-sm"
          >
            <span className="relative flex h-2 w-2 mr-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            Zionstand Digital Technologies — Website Care+™
          </Badge>
        </div>

        <h1 className="text-4xl md:text-7xl font-bold tracking-tight text-white mb-6">
          Beyond Building. <br />
          <span className="text-red-600">Total Performance.</span>
        </h1>

        <p className="max-w-2xl mx-auto text-[#c9a0a0] text-lg md:text-xl mb-10 leading-relaxed">
          Subscription-based website management, business IT support, data
          intelligence, and AI optimization — for Nigerian businesses that can't
          afford to stand still.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 mb-10">
          <Button size="lg" className="w-full md:w-auto">
            View Plans <ArrowRight />
          </Button>
          <Button
            size="lg"
            asChild
            variant="outline"
            className="border-[#3d1010] bg-[#1a0505]/60 text-white hover:bg-[#2a0808] backdrop-blur-sm w-full md:w-auto hover:text-white transition-colors"
          >
            <a target="_blank" href={WHATSAPP_LINK}>
              <MessageCircle /> Chat on WhatsApp
            </a>
          </Button>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto border-t border-[#3d1010]/60 pt-6">
          <div className="flex items-center justify-center gap-3 group">
            <div className="p-2 rounded-lg bg-primary/10 border border-primary/20 group-hover:border-primary/50 transition-colors">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <div className="text-left">
              <div className="text-white font-bold">99.9%</div>
              <div className="text-[#c9a0a0] text-sm">Uptime Guarantee</div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 group">
            <div className="p-2 rounded-lg bg-primary/10 border border-primary/20 group-hover:border-primary/50 transition-colors">
              <Clock className="h-5 w-5 text-primary" />
            </div>
            <div className="text-left">
              <div className="text-white font-bold">&lt; 2hrs</div>
              <div className="text-[#c9a0a0] text-sm">Avg Response Time</div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 group">
            <div className="p-2 rounded-lg bg-primary/10 border border-primary/20 group-hover:border-primary/50 transition-colors">
              <BarChart3 className="h-5 w-5 text-primary" />
            </div>
            <div className="text-left">
              <div className="text-white font-bold">200+</div>
              <div className="text-[#c9a0a0] text-sm">Sites Managed</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
