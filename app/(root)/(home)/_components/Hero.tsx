import React from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Shield,
  Clock,
  BarChart3,
} from "lucide-react";
import { WHATSAPP_LINK } from "@/constants";
import Link from "next/link";

export const Hero = () => {
  return (
    <section className="relative min-h-[90vh] w-full flex items-center overflow-hidden bg-[#0d0203] py-20">
      {/* BACKGROUND GLOWS (Subtle wine accents) */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary/10 blur-[120px] rounded-full z-[1]" />

      <div className="container relative z-10 mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* LEFT COLUMN: TEXT CONTENT */}
          <div className="text-left space-y-8">
            <div>
              <Badge
                variant="outline"
                className="bg-primary/10 text-white border-primary/30 px-4 py-1 rounded-full backdrop-blur-sm mb-6"
              >
                <span className="relative flex h-2 w-2 mr-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                Digital Operations & Infrastructure Assurance
              </Badge>

              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-white mb-6 leading-[1.1]">
                Digital Infrastructure <br />
                <span className="text-white drop-shadow-[0_0_20px_rgba(200,20,20,0.8)]">
                  Should Never Be Your Weak Point
                </span>
              </h1>

              <p className="max-w-xl text-white text-lg md:text-xl leading-relaxed">
                STAXIS by ZDT is a managed IT infrastructure and digital
                operations service built for businesses that need
                enterprise-grade technology management without the cost of
                building an in-house team.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4">
              <Button size="lg" className="w-full sm:w-auto px-8" asChild>
                <Link href="/audit">Book Free Assessment</Link>
              </Button>
              <Button
                size="lg"
                asChild
                variant="outline"
                className="border-[#3d1010] bg-[#1a0505]/60 text-white hover:bg-[#2a0808] backdrop-blur-sm w-full sm:w-auto hover:text-white transition-colors"
              >
                <Link href="">View Prices</Link>
              </Button>
            </div>

            {/* Stats Row - Simplified for side-layout */}
            <div className="hidden  grid-cols-3 gap-6 pt-8 border-t border-[#3d1010]/60">
              <div className="flex items-center gap-3">
                <Shield className="h-5 w-5 text-primary shrink-0" />
                <div>
                  <div className="text-white font-bold text-sm">99.9%</div>
                  <div className="text-[#c9a0a0] text-xs">Uptime</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-primary shrink-0" />
                <div>
                  <div className="text-white font-bold text-sm">&lt; 2hrs</div>
                  <div className="text-[#c9a0a0] text-xs">Response</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <BarChart3 className="h-5 w-5 text-primary shrink-0" />
                <div>
                  <div className="text-white font-bold text-sm">100+</div>
                  <div className="text-[#c9a0a0] text-xs">Managed</div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: THE IMAGE */}
          <div className="relative group lg:h-[600px] hidden lg:flex items-center justify-center">
            {/* Image Container with Decorative Borders */}
            <div className="relative z-10 w-full aspect-square lg:aspect-auto lg:h-full overflow-hidden rounded-2xl border border-[#3d1010]/50 shadow-2xl">
              <Image
                src="/assets/images/hero-bg.jpg"
                alt="Infrastructure"
                fill
                priority
                sizes="(max-width: 1024px) 0vw, 50vw"
                className="object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-700"
              />

              {/* Gradient Overlay on image to blend with background */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0d0203] via-transparent to-transparent opacity-60" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0d0203] via-transparent to-transparent opacity-40 lg:block hidden" />
            </div>

            {/* Decorative "Tech" frames behind the image */}
            <div className="absolute -top-4 -right-4 w-24 h-24 border-t-2 border-r-2 border-primary/30 rounded-tr-3xl" />
            <div className="absolute -bottom-4 -left-4 w-24 h-24 border-b-2 border-l-2 border-primary/30 rounded-bl-3xl" />
          </div>
        </div>
      </div>
    </section>
  );
};
