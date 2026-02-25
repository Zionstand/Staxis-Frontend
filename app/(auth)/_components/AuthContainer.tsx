"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { LoginForm } from "./LoginForm";
import { RegisterForm } from "./RegisterForm";
import Image from "next/image";
import { SmallLogo } from "@/components/Logo";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const AuthContainer = () => {
  return (
    <Card className="border-none shadow-2xl overflow-hidden bg-white dark:bg-card">
      <CardHeader className="flex flex-col items-center pt-4">
        <Link
          href="/"
          className="flex items-center hover:text-primary text-slate-900 mb-4"
        >
          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center font-bold text-xl">
            <SmallLogo />
          </div>
          <span className="text-2xl font-bold">Care+</span>
        </Link>
        <p className="text-slate-500 text-sm">
          Sign in to your account or create a new one
        </p>
      </CardHeader>

      <CardContent className="pb-4">
        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="login">Login</TabsTrigger>
            <TabsTrigger value="register">Sign Up</TabsTrigger>
          </TabsList>

          <TabsContent value="login">
            <LoginForm />
          </TabsContent>

          <TabsContent value="register">
            <RegisterForm />
          </TabsContent>
        </Tabs>

        <div className="mt-8 text-center">
          <Button variant={"ghost"} className="w-full" asChild>
            <Link href="/">Admin? Click here to login</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
