// import { CheckCircle2, Globe, ArrowRight, ExternalLink } from "lucide-react";
// import { Badge } from "@/components/ui/badge";
// import { Button } from "./ui/button";

// export const BuildAndProtect = () => {
//   return (
//     <section className="py-24 bg-[#0a0505] relative overflow-hidden text-white">
//       {/* Background Accent Glow */}
//       <div className="absolute top-1/2 -right-1/4 w-[600px] h-[600px] bg-primary/10 blur-[120px] rounded-full" />

//       <div className="container relative z-10 mx-auto px-4">
//         {/* Header */}
//         <div className="text-center mb-16">
//           <Badge
//             variant="outline"
//             className="bg-white/5 border-white/10 text-slate-400 mb-4 px-4 py-1"
//           >
//             🚀 DON'T HAVE A WEBSITE YET?
//           </Badge>
//           <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
//             We Build It. Then We{" "}
//             <span className="text-primary">Protect It.</span>
//           </h2>
//           <p className="text-slate-400 max-w-3xl mx-auto text-lg leading-relaxed">
//             Care+™ is designed to maintain and protect websites that already
//             exist — but if you're still running your business without one,
//             you're invisible to the customers searching for you right now.
//           </p>
//         </div>

//         <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center max-w-6xl mx-auto">
//           {/* Left Column: Capabilities */}
//           <div className="lg:col-span-7 space-y-8">
//             <div>
//               <h3 className="text-2xl font-bold mb-6">What ZDT builds:</h3>
//               <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 {[
//                   "Business & corporate websites",
//                   "E-commerce & online stores",
//                   "Landing pages & marketing funnels",
//                   "Nonprofit & NGO websites",
//                   "Portfolio & personal brand sites",
//                 ].map((item, i) => (
//                   <li
//                     key={i}
//                     className="flex items-center gap-3 text-slate-300"
//                   >
//                     <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
//                     <span>{item}</span>
//                   </li>
//                 ))}
//               </ul>
//             </div>

//             {/* Benefit Card */}
//             <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 backdrop-blur-sm">
//               <div className="flex gap-4">
//                 <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center text-primary shrink-0">
//                   <Globe className="w-6 h-6" />
//                 </div>
//                 <div>
//                   <h4 className="font-bold text-lg mb-2">
//                     Why do both with ZDT?
//                   </h4>
//                   <p className="text-slate-400 text-sm leading-relaxed">
//                     When the same team builds and maintains your website, there
//                     are no handoff gaps, no blame games, and no "that wasn't
//                     us." You get one accountable partner from launch to
//                     long-term performance.
//                   </p>
//                 </div>
//               </div>
//             </div>

//             {/* Special Offer Badge */}
//             <div className="inline-flex items-center gap-3 px-4 py-2 rounded-lg bg-primary/10 border border-primary/20">
//               <span className="relative flex h-2 w-2">
//                 <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
//                 <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
//               </span>
//               <p className="text-sm font-medium">
//                 <span className="text-primary font-bold">Special offer:</span>{" "}
//                 New website projects come with 3 months of Starter Care+
//                 included — no extra charge.
//               </p>
//             </div>
//           </div>

//           {/* Right Column: CTA Card */}
//           <div className="lg:col-span-5">
//             <div className="p-8 md:p-10 rounded-[2.5rem] bg-gradient-to-b from-white/[0.08] to-transparent border border-white/10 shadow-2xl relative overflow-hidden group">
//               <div className="relative z-10">
//                 <h3 className="text-2xl md:text-3xl font-bold mb-4">
//                   Ready to Launch Your Website?
//                 </h3>
//                 <p className="text-slate-400 mb-8">
//                   Get a custom quote for your project. Our team will respond
//                   within 24 hours with a detailed proposal tailored to your
//                   business needs.
//                 </p>

//                 <div className="space-y-4">
//                   <Button className="w-full h-14 bg-primary hover:bg-primary/90 text-white text-lg font-bold rounded-xl shadow-[0_10px_30px_rgba(136,8,8,0.3)] transition-all">
//                     Get a Website Quote <ArrowRight className="ml-2 w-5 h-5" />
//                   </Button>

//                   <Button
//                     variant="outline"
//                     className="w-full h-14 border-white/10 bg-white/5 hover:bg-white/10 text-white rounded-xl"
//                   >
//                     View Our Portfolio <ExternalLink className="ml-2 w-4 h-4" />
//                   </Button>
//                 </div>

//                 <p className="text-center mt-6 text-slate-500 text-sm italic">
//                   Trusted by 200+ Nigerian businesses
//                 </p>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// };

import { CheckCircle2, Globe, ArrowRight, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "../../../../components/ui/button";

export const BuildAndProtect = () => {
  return (
    <section className="py-24 bg-[#0d0203] relative overflow-hidden text-white">
      {/* Background Accent Glow */}
      <div className="absolute top-1/2 -right-1/4 w-[600px] h-[600px] bg-primary/10 blur-[120px] rounded-full" />
      <div className="absolute top-0 left-1/4 w-[400px] h-[300px] bg-[#8b0000]/10 blur-[100px] rounded-full" />

      <div className="container relative z-10 mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-16">
          <Badge
            variant="outline"
            className="bg-[#1a0505]/60 border-[#3d1010] text-[#c9a0a0] mb-4 px-4 py-1"
          >
            🚀 DON'T HAVE A WEBSITE YET?
          </Badge>
          <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            We Build It. Then We{" "}
            <span className="text-primary">Protect It.</span>
          </h2>
          <p className="text-[#c9a0a0] max-w-3xl mx-auto text-lg leading-relaxed">
            Care+™ is designed to maintain and protect websites that already
            exist — but if you're still running your business without one,
            you're invisible to the customers searching for you right now.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center max-w-6xl mx-auto">
          {/* Left Column: Capabilities */}
          <div className="lg:col-span-7 space-y-8">
            <div>
              <h3 className="text-2xl font-bold mb-6">What ZDT builds:</h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  "Business & corporate websites",
                  "E-commerce & online stores",
                  "Landing pages & marketing funnels",
                  "Nonprofit & NGO websites",
                  "Portfolio & personal brand sites",
                ].map((item, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-3 text-[#c9a0a0]"
                  >
                    <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Benefit Card */}
            <div className="p-6 rounded-2xl bg-[#1a0505]/40 border border-[#3d1010] backdrop-blur-sm">
              <div className="flex gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center text-primary shrink-0">
                  <Globe className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-lg mb-2">
                    Why do both with ZDT?
                  </h4>
                  <p className="text-[#c9a0a0] text-sm leading-relaxed">
                    When the same team builds and maintains your website, there
                    are no handoff gaps, no blame games, and no "that wasn't
                    us." You get one accountable partner from launch to
                    long-term performance.
                  </p>
                </div>
              </div>
            </div>

            {/* Special Offer Badge */}
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-lg bg-primary/10 border border-primary/20">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              <p className="text-sm font-medium text-[#c9a0a0]">
                <span className="text-primary font-bold">Special offer:</span>{" "}
                New website projects come with 3 months of Starter Care+
                included — no extra charge.
              </p>
            </div>
          </div>

          {/* Right Column: CTA Card */}
          <div className="lg:col-span-5">
            <div className="p-8 md:p-10 rounded-[2.5rem] bg-gradient-to-b from-[#1a0505]/60 to-transparent border border-[#3d1010] shadow-2xl relative overflow-hidden group">
              <div className="relative z-10">
                <h3 className="text-2xl md:text-3xl font-bold mb-4">
                  Ready to Launch Your Website?
                </h3>
                <p className="text-[#c9a0a0] mb-8">
                  Get a custom quote for your project. Our team will respond
                  within 24 hours with a detailed proposal tailored to your
                  business needs.
                </p>

                <div className="space-y-4">
                  <Button className="w-full h-14 bg-primary hover:bg-primary/90 text-white text-lg font-bold rounded-xl shadow-[0_10px_30px_rgba(136,8,8,0.3)] transition-all">
                    Get a Website Quote <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>

                  <Button
                    variant="outline"
                    className="w-full h-14 border-[#3d1010] bg-[#1a0505]/40 hover:bg-[#2a0808] text-white rounded-xl transition-colors"
                  >
                    View Our Portfolio <ExternalLink className="ml-2 w-4 h-4" />
                  </Button>
                </div>

                <p className="text-center mt-6 text-[#7a4545] text-sm italic">
                  Trusted by 200+ Nigerian businesses
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
