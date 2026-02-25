"use client";

import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mail, Phone, ShieldCheck, Calendar } from "lucide-react";
import Image from "next/image";
import { PageHeader } from "@/components/PageHeader";
import { DEFAULT_PROFILE_IMAGE } from "@/constants";

const ITManagerPage = () => {
  return (
    <div className="space-y-4">
      <PageHeader
        back
        title={"Your Dedicated IT Manager"}
        description={"Delegated support contact for your subscription"}
      />
      <Card>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 items-start">
            {/* Circular Avatar */}
            <div className="relative w-32 h-32 shrink-0">
              <div className="absolute inset-0 rounded-full border-4 border-slate-100" />
              <Image
                width={1000}
                height={1000}
                src={DEFAULT_PROFILE_IMAGE} // Replace with actual image path
                alt="David Olowo"
                className="w-full h-full rounded-full object-cover"
              />
            </div>

            {/* Profile Details */}
            <div className="space-y-3 flex-1">
              <div>
                <h2 className="text-2xl font-bold">David Olowo</h2>
                <p className="text-primary font-medium text-sm uppercase">
                  Senior Systems Administrator
                </p>
              </div>

              <p className="text-muted-foreground text-sm leading-relaxed">
                David manages your cloud infrastructure, security patching, and
                disaster recovery protocols. He has over 8 years of experience
                with Microsoft 365 and enterprise network security.
              </p>

              {/* Contact Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Mail className="w-4 h-4 text-primary" />
                  <span>david.o@zionstand.com</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Phone className="w-4 h-4 text-primary" />
                  <span>+234 800 123 4567</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <ShieldCheck className="w-4 h-4 text-primary" />
                  <span>Cert: Azure, AWS, CISSP</span>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-3">
                <Button>Schedule a Call</Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ITManagerPage;
