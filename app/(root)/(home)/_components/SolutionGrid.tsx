// // // import {
// // //   RefreshCcw,
// // //   ShieldCheck,
// // //   Gauge,
// // //   Database,
// // //   Headset,
// // //   FileText,
// // // } from "lucide-react";
// // // import { Badge } from "./ui/badge";

// // // const features = [
// // //   {
// // //     title: "Regular Updates",
// // //     desc: "WordPress core, plugins, and themes kept current.",
// // //     icon: <RefreshCcw className="w-6 h-6" />,
// // //   },
// // //   {
// // //     title: "Security Monitoring",
// // //     desc: "24/7 malware scanning and firewall management.",
// // //     icon: <ShieldCheck className="w-6 h-6" />,
// // //   },
// // //   {
// // //     title: "Performance Optimization",
// // //     desc: "Speed audits and CDN management for fast loads.",
// // //     icon: <Gauge className="w-6 h-6" />,
// // //   },
// // //   {
// // //     title: "Daily Backups",
// // //     desc: "Automatic backups stored off-site with 4hr recovery.",
// // //     icon: <Database className="w-6 h-6" />,
// // //   },
// // //   {
// // //     title: "WhatsApp Support",
// // //     desc: "Direct access for request changes and updates.",
// // //     icon: <Headset className="w-6 h-6" />,
// // //   },
// // //   {
// // //     title: "Monthly Reports",
// // //     desc: "Transparent reports covering uptime and speed.",
// // //     icon: <FileText className="w-6 h-6" />,
// // //   },
// // // ];

// // // export const SolutionGrid = () => (
// // //   <section id="services" className="py-24 bg-[#1e0101] text-white">
// // //     <div className="container">
// // //       <div className="text-center mb-10">
// // //         {/* Updated Badge with Primary Wine color */}
// // //         <Badge
// // //           variant="outline"
// // //           className="bg-primary/10 text-white border-primary mb-4 px-4 py-1"
// // //         >
// // //           THE SOLUTION
// // //         </Badge>
// // //         <h2 className="text-3xl md:text-5xl font-bold mb-6 tracking-tight">
// // //           Website Care+™ Is Your{" "}
// // //           <span className="text-red-600 drop-shadow-[0_0_15px_rgba(136,8,8,0.3)]">
// // //             Always-On
// // //           </span>{" "}
// // //           Web Team
// // //         </h2>
// // //         <p className="text-white max-w-2xl mx-auto">
// // //           A structured, subscription-based service that handles every aspect of
// // //           your website.
// // //         </p>
// // //       </div>

// // //       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
// // //         {features.map((f, i) => (
// // //           <div
// // //             key={i}
// // //             className="p-8 rounded-2xl border border-primary/20 bg-primary/5 hover:border-primary/40 hover:bg-primary/10 transition-all duration-300 group relative overflow-hidden"
// // //           >
// // //             {/* Subtle hover gradient flare */}
// // //             <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

// // //             <div className="relative z-10">
// // //               <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 text-primary group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all duration-300 shadow-[0_0_15px_rgba(136,8,8,0.1)]">
// // //                 {f.icon}
// // //               </div>
// // //               <h3 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors">
// // //                 {f.title}
// // //               </h3>
// // //               <p className="text-slate-400 leading-relaxed text-sm">{f.desc}</p>
// // //             </div>
// // //           </div>
// // //         ))}
// // //       </div>
// // //     </div>
// // //   </section>
// // // );

// // import {
// //   RefreshCcw,
// //   ShieldCheck,
// //   Gauge,
// //   Database,
// //   Headset,
// //   FileText,
// // } from "lucide-react";
// // import { Badge } from "./ui/badge";

// // const features = [
// //   {
// //     title: "Regular Updates",
// //     desc: "WordPress core, plugins, and themes kept current. No more outdated software vulnerabilities.",
// //     icon: <RefreshCcw className="w-6 h-6" />,
// //   },
// //   {
// //     title: "Security Monitoring",
// //     desc: "24/7 malware scanning, firewall management, and intrusion detection to keep threats out.",
// //     icon: <ShieldCheck className="w-6 h-6" />,
// //   },
// //   {
// //     title: "Performance Optimization",
// //     desc: "Speed audits, image optimization, and CDN management for lightning-fast load times.",
// //     icon: <Gauge className="w-6 h-6" />,
// //   },
// //   {
// //     title: "Daily Backups",
// //     desc: "Automatic daily backups stored off-site. Full site recovery in under 4 hours if disaster strikes.",
// //     icon: <Database className="w-6 h-6" />,
// //   },
// //   {
// //     title: "WhatsApp Support",
// //     desc: "Direct access to our team. Submit tickets and request changes directly on WhatsApp.",
// //     icon: <Headset className="w-6 h-6" />,
// //   },
// //   {
// //     title: "Monthly Reports",
// //     desc: "Transparent monthly reports covering uptime, security events, and work completed.",
// //     icon: <FileText className="w-6 h-6" />,
// //   },
// // ];

// // export const SolutionGrid = () => (
// //   <section id="services" className="py-24 bg-[#0a0101] text-white">
// //     {/* Note: I darkened the bg slightly to #0a0101 for better contrast with the red cards */}
// //     <div className="container mx-auto px-4">
// //       <div className="text-center mb-16">
// //         <Badge
// //           variant="outline"
// //           className="bg-primary/10 text-white border-primary/50 mb-4 px-4 py-1"
// //         >
// //           THE SOLUTION
// //         </Badge>
// //         <h2 className="text-3xl md:text-6xl font-bold mb-6 tracking-tight">
// //           Website Care+™ Is Your{" "}
// //           <span className="text-primary drop-shadow-[0_0_15px_rgba(136,8,8,0.5)]">
// //             Always-On
// //           </span>{" "}
// //           Web Team
// //         </h2>
// //         <p className="text-slate-300 max-w-2xl mx-auto text-lg">
// //           A structured, subscription-based service that handles every aspect of
// //           your website — so you can focus on running your business.
// //         </p>
// //       </div>

// //       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
// //         {features.map((f, i) => (
// //           <div
// //             key={i}
// //             className="p-8 rounded-3xl border border-white/5 bg-white/[0.02] hover:border-primary/40 hover:bg-primary/[0.05] transition-all duration-500 group relative overflow-hidden"
// //           >
// //             {/* Hover Gradient Flare */}
// //             <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

// //             <div className="relative z-10">
// //               <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6 text-primary group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all duration-300 shadow-[0_0_20px_rgba(136,8,8,0.15)]">
// //                 {f.icon}
// //               </div>
// //               <h3 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors duration-300">
// //                 {f.title}
// //               </h3>
// //               <p className="text-slate-400 leading-relaxed text-sm group-hover:text-slate-300 transition-colors">
// //                 {f.desc}
// //               </p>
// //             </div>
// //           </div>
// //         ))}
// //       </div>
// //     </div>
// //   </section>
// // );

// import {
//   Globe,
//   Settings,
//   BarChart3,
//   CheckCircle2,
//   ArrowRight,
// } from "lucide-react";
// import { Badge } from "./ui/badge";
// import { Button } from "./ui/button";

// const serviceTracks = [
//   {
//     title: "Track 1 — Web & Digital Care",
//     desc: "Full management of your website — updates, backups, security, speed, and content changes.",
//     buttonText: "See Web & Digital Plans",
//     icon: <Globe className="w-6 h-6" />,
//     features: [
//       "WordPress core, plugin & theme updates",
//       "24/7 security monitoring & firewall",
//       "Daily off-site backups with fast restoration",
//       "Speed audits and CDN management",
//       "Monthly performance reports",
//       "WhatsApp support for changes",
//     ],
//   },
//   {
//     title: "Track 2 — Business Systems",
//     desc: "Managed support for the internal technology your team depends on every day.",
//     buttonText: "See Business Systems Plans",
//     icon: <Settings className="w-6 h-6" />,
//     features: [
//       "Microsoft 365 user & license management",
//       "Teams, Exchange & SharePoint admin",
//       "Email security (SPF, DKIM, DMARC)",
//       "Remote IT helpdesk support",
//       "Cloud environment monitoring",
//       "Quarterly IT security audits",
//     ],
//   },
//   {
//     title: "Track 3 — Data Intelligence",
//     desc: "Turn your website and business data into clarity with custom dashboards and analytics.",
//     buttonText: "See Data Intelligence Plans",
//     icon: <BarChart3 className="w-6 h-6" />,
//     features: [
//       "GA4 traffic analysis & behavior reporting",
//       "Heatmap and session recording review",
//       "Social media analytics (Enterprise only)",
//       "Data-driven website audit reports",
//       "Custom Power BI / Tableau dashboards",
//       "Monthly insights with actionable steps",
//     ],
//   },
// ];

// export const SolutionGrid = () => (
//   <section id="services" className="py-24 bg-[#050101] text-white">
//     <div className="container mx-auto px-4">
//       <div className="text-center mb-16">
//         <Badge
//           variant="outline"
//           className="bg-primary/10 text-white border-primary/50 mb-4 px-4 py-1"
//         >
//           SERVICE TRACKS
//         </Badge>
//         <h2 className="text-3xl md:text-6xl font-bold mb-6 tracking-tight">
//           Comprehensive{" "}
//           <span className="text-primary drop-shadow-[0_0_15px_rgba(136,8,8,0.5)]">
//             Digital Management
//           </span>
//         </h2>
//         <p className="text-slate-400 max-w-2xl mx-auto text-lg italic">
//           Select the track that best fits your business operation needs.
//         </p>
//       </div>

//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
//         {serviceTracks.map((track, i) => (
//           <div
//             key={i}
//             className="flex flex-col p-8 rounded-[2.5rem] border border-white/5 bg-white/[0.03] backdrop-blur-sm hover:border-primary/40 hover:bg-primary/[0.02] transition-all duration-500 group relative"
//           >
//             {/* Header Area */}
//             <div className="mb-8">
//               <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 text-primary border border-primary/20 shadow-[0_0_20px_rgba(136,8,8,0.1)] group-hover:bg-primary group-hover:text-white transition-all duration-300">
//                 {track.icon}
//               </div>
//               <h3 className="text-2xl font-bold mb-4">{track.title}</h3>
//               <p className="text-slate-400 text-sm leading-relaxed">
//                 {track.desc}
//               </p>
//             </div>

//             {/* Feature List */}
//             <div className="flex-grow">
//               <p className="text-xs font-bold uppercase tracking-widest text-primary mb-4 opacity-70">
//                 Includes:
//               </p>
//               <ul className="space-y-4 mb-10">
//                 {track.features.map((item, idx) => (
//                   <li
//                     key={idx}
//                     className="flex items-start gap-3 text-sm text-slate-300"
//                   >
//                     <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
//                     <span>{item}</span>
//                   </li>
//                 ))}
//               </ul>
//             </div>

//             {/* Action Button */}
//             <Button className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl shadow-[0_5px_15px_rgba(136,8,8,0.2)]">
//               {track.buttonText} <ArrowRight className="ml-2 w-4 h-4" />
//             </Button>
//           </div>
//         ))}
//       </div>
//     </div>
//   </section>
// );

import {
  Globe,
  Settings,
  BarChart3,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { Badge } from "../../../../components/ui/badge";
import { Button } from "../../../../components/ui/button";

const serviceTracks = [
  {
    title: "Track 1 — Web & Digital Care",
    desc: "Full management of your website — updates, backups, security, speed, and content changes.",
    buttonText: "See Web & Digital Plans",
    icon: <Globe className="w-6 h-6" />,
    features: [
      "WordPress core, plugin & theme updates",
      "24/7 security monitoring & firewall",
      "Daily off-site backups with fast restoration",
      "Speed audits and CDN management",
      "Monthly performance reports",
      "WhatsApp support for changes",
    ],
  },
  {
    title: "Track 2 — Business Systems",
    desc: "Managed support for the internal technology your team depends on every day.",
    buttonText: "See Business Systems Plans",
    icon: <Settings className="w-6 h-6" />,
    features: [
      "Microsoft 365 user & license management",
      "Teams, Exchange & SharePoint admin",
      "Email security (SPF, DKIM, DMARC)",
      "Remote IT helpdesk support",
      "Cloud environment monitoring",
      "Quarterly IT security audits",
    ],
  },
  {
    title: "Track 3 — Data Intelligence",
    desc: "Turn your website and business data into clarity with custom dashboards and analytics.",
    buttonText: "See Data Intelligence Plans",
    icon: <BarChart3 className="w-6 h-6" />,
    features: [
      "GA4 traffic analysis & behavior reporting",
      "Heatmap and session recording review",
      "Social media analytics (Enterprise only)",
      "Data-driven website audit reports",
      "Custom Power BI / Tableau dashboards",
      "Monthly insights with actionable steps",
    ],
  },
];

export const SolutionGrid = () => (
  <section id="services" className="py-24 bg-white text-slate-900">
    <div className="container mx-auto px-4">
      <div className="text-center mb-16">
        <Badge
          variant="outline"
          className="bg-primary/5 text-primary border-primary/20 mb-4 px-4 py-1"
        >
          SERVICE TRACKS
        </Badge>
        <h2 className="text-4xl md:text-6xl font-bold mb-6 tracking-tight text-slate-900">
          Comprehensive <span className="text-primary">Digital Management</span>
        </h2>
        <p className="text-slate-500 max-w-2xl mx-auto text-lg leading-relaxed">
          Select the track that best fits your business operation needs. Expert
          support for every layer of your digital stack.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
        {serviceTracks.map((track, i) => (
          <div
            key={i}
            className="flex flex-col p-8 rounded-[2rem] border border-slate-100 bg-slate-50/50 hover:bg-white hover:border-primary/20 hover:shadow-[0_20px_50px_rgba(136,8,8,0.08)] transition-all duration-500 group relative"
          >
            {/* Header Area */}
            <div className="mb-8">
              <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center mb-6 text-primary border border-slate-100 shadow-sm group-hover:bg-primary group-hover:text-white group-hover:border-primary transition-all duration-300">
                {track.icon}
              </div>
              <h3 className="text-2xl font-bold mb-4 text-slate-900 group-hover:text-primary transition-colors">
                {track.title}
              </h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                {track.desc}
              </p>
            </div>

            {/* Feature List */}
            <div className="flex-grow">
              <div className="h-px w-full bg-slate-200 mb-6" />
              <ul className="space-y-4 mb-10">
                {track.features.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm text-slate-600"
                  >
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span className="group-hover:text-slate-900 transition-colors">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Action Button */}
            <Button className="w-full h-12 bg-slate-900 hover:bg-primary text-white font-bold rounded-xl transition-all duration-300 shadow-md hover:shadow-primary/20">
              {track.buttonText} <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  </section>
);
