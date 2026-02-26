"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const companySchema = z.object({
  companyName: z.string().min(2, "Company name is required"),
  website: z
    .string()
    .min(1, "Website is required")
    .transform((value) => {
      // add https:// if user didn't include protocol
      if (!/^https?:\/\//i.test(value)) {
        return `https://${value}`;
      }
      return value;
    })
    .pipe(z.string().url("Enter a valid URL")),
});

export const CompanyForm = ({
  onNext,
  onBack,
}: {
  onNext: (data: any) => void;
  onBack: () => void;
}) => {
  const form = useForm<z.infer<typeof companySchema>>({
    resolver: zodResolver(companySchema),
    defaultValues: { companyName: "", website: "" },
  });

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle>Business Info</CardTitle>
        <CardDescription>Tell us about your organization.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onNext)} className="space-y-4">
            <FormField
              control={form.control}
              name="companyName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Company Name</FormLabel>
                  <FormControl>
                    <Input placeholder="ZDT Solutions" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="website"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Website URL</FormLabel>
                  <FormControl>
                    {/* <Input placeholder="https://..." {...field} /> */}
                    <InputGroup>
                      <InputGroupAddon>
                        <InputGroupText>https://</InputGroupText>
                      </InputGroupAddon>
                      <InputGroupInput
                        placeholder="example.com"
                        className="!pl-0.5"
                        {...field}
                      />
                      <InputGroupAddon align="inline-end">
                        {/* <InputGroupText>.com</InputGroupText> */}
                      </InputGroupAddon>
                    </InputGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex gap-4">
              <Button type="button" variant="ghost" onClick={onBack}>
                Back
              </Button>
              <Button>Next</Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};
