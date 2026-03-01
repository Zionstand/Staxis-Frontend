import Link from "next/link";
import { MessageSquare } from "lucide-react";
import { Logo } from "./Logo";
import {
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandWhatsapp,
} from "@tabler/icons-react";
import { env } from "@/lib/env";
import { homeNavLinks } from "@/constants/nav-links";

export const Footer = () => {
  return (
    <footer className="bg-[#0d0203] text-white pt-24 pb-12 border-t border-[#3d1010]/50">
      <div className="container">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 mb-16">
          {/* Brand Column */}
          <div className="space-y-2">
            <Logo type="white" />
            <div className="space-y-3">
              <p className="text-[#c9a0a0] text-sm leading-relaxed">
                STAXIS is ZDT's managed IT infrastructure and digital operations
                service — built for businesses that need enterprise-grade
                technology management without the cost of building an in-house
                team.
              </p>
              <div className="flex flex-wrap gap-4">
                <div className="h-10 w-10 rounded-full bg-[#1a0505] border border-[#3d1010] flex items-center justify-center hover:border-primary transition-colors cursor-pointer">
                  <MessageSquare className="h-4 w-4 text-[#c9a0a0]" />
                </div>
                <div className="h-10 w-10 rounded-full bg-[#1a0505] border border-[#3d1010] flex items-center justify-center hover:border-primary transition-colors cursor-pointer">
                  <IconBrandWhatsapp className="h-4 w-4 text-[#c9a0a0]" />
                </div>
                <div className="h-10 w-10 rounded-full bg-[#1a0505] border border-[#3d1010] flex items-center justify-center hover:border-primary transition-colors cursor-pointer">
                  <IconBrandFacebook className="h-4 w-4 text-[#c9a0a0]" />
                </div>
                <div className="h-10 w-10 rounded-full bg-[#1a0505] border border-[#3d1010] flex items-center justify-center hover:border-primary transition-colors cursor-pointer">
                  <IconBrandInstagram className="h-4 w-4 text-[#c9a0a0]" />
                </div>
              </div>
            </div>
          </div>

          {/* Links Columns */}
          {/* <div>
            <h4 className="font-bold mb-6">Services</h4>
            <ul className="space-y-4 text-sm text-[#c9a0a0]">
              <li>
                <Link href="#" className="hover:text-primary transition-colors">
                  Website Staxis
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-primary transition-colors">
                  AI Optimization
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-primary transition-colors">
                  Security Audits
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-primary transition-colors">
                  Custom Development
                </Link>
              </li>
            </ul>
          </div> */}

          <div>
            <h4 className="font-bold mb-6">Company</h4>
            <ul className="space-y-4 text-sm text-[#c9a0a0]">
              {homeNavLinks.map(({ slug, label }, index) => (
                <li key={index}>
                  <Link
                    href={slug}
                    className="hover:text-primary transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
              <li>
                <a
                  href={`mailto:${env.NEXT_PUBLIC_SUPPORT_EMAIL_ADDRESS}`}
                  className="hover:text-primary transition-colors"
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-6">Legal</h4>
            <ul className="space-y-4 text-sm text-[#c9a0a0]">
              <li>
                <Link
                  href="/privacy"
                  className="hover:text-primary transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="hover:text-primary transition-colors"
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-primary transition-colors">
                  SLA Agreement
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-[#3d1010]/50 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-[#7a4545]">
          <p>© 2026 Zionstand Digital Technologies. All rights reserved.</p>
          <div className="flex gap-6">
            <span>Lagos, Nigeria</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
