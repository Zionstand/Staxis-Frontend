"use client";

import { useEffect, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { fetchData, postData } from "@/lib/api";
import { toast } from "sonner";
import { Loader } from "@/components/Loader";

const COMPANY_SIZES = ["1-10", "11-50", "51-200", "201-500", "500+"];

const schema = z.object({
  companyName: z.string().min(2, "Company name is required"),
  website: z.string().url("Enter a valid URL").optional().or(z.literal("")),
  industry: z.string().min(2, "Industry is required"),
  companySize: z.string().min(1, "Company size is required"),
  address: z.string().min(2, "Address is required"),
  city: z.string().min(2, "City is required"),
  state: z.string().optional(),
  country: z.string().min(2, "Country is required"),
  companyPhone: z.string().optional(),
  rcNumber: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

export const CompanyForm = () => {
  const [pending, startTransition] = useTransition();
  const [loading, setLoading] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      companyName: "", website: "", industry: "", companySize: "",
      address: "", city: "", state: "", country: "", companyPhone: "", rcNumber: "",
    },
  });

  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    fetchData<{ company: any }>("/user/me")
      .then(({ company }) => {
        if (company) {
          reset({
            companyName: company.name ?? "",
            website: company.websiteUrl ?? "",
            industry: company.industry ?? "",
            companySize: company.companySize ?? "",
            address: company.address ?? "",
            city: company.city ?? "",
            state: company.state ?? "",
            country: company.country ?? "",
            companyPhone: company.companyPhone ?? "",
            rcNumber: company.rcNumber ?? "",
          });
        }
      })
      .catch(() => toast.error("Failed to load company details"))
      .finally(() => setLoading(false));
  }, [reset]);

  const onSubmit = (values: FormValues) => {
    startTransition(async () => {
      try {
        await postData("/onboarding/company", values);
        toast.success("Company details updated successfully");
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (err: any) {
        const message = err?.response?.data?.message ?? "Failed to update company details";
        toast.error(Array.isArray(message) ? message[0] : message);
      }
    });
  };

  if (loading) {
    return (
      <div className="card card-lg">
        <div style={{ display: "flex", justifyContent: "center", padding: "40px 0" }}>
          <Loader text="Loading company details..." />
        </div>
      </div>
    );
  }

  return (
    <div className="card card-lg">
      <div className="card-header">
        <div className="card-title">Company Details</div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="form-group">
          <label className="form-label">Company name</label>
          <input className="form-input" placeholder="Acme Inc." {...register("companyName")} />
          {errors.companyName && <p className="form-error">{errors.companyName.message}</p>}
        </div>

        <div className="form-group">
          <label className="form-label">Website URL</label>
          <input className="form-input" placeholder="https://example.com" {...register("website")} />
          {errors.website && <p className="form-error">{errors.website.message}</p>}
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label className="form-label">Industry</label>
            <input className="form-input" placeholder="Technology" {...register("industry")} />
            {errors.industry && <p className="form-error">{errors.industry.message}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Company size</label>
            <select className="form-select" {...register("companySize")}>
              <option value="">Select size</option>
              {COMPANY_SIZES.map((s) => (
                <option key={s} value={s}>{s} employees</option>
              ))}
            </select>
            {errors.companySize && <p className="form-error">{errors.companySize.message}</p>}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Address</label>
          <input className="form-input" placeholder="14 Victoria Island" {...register("address")} />
          {errors.address && <p className="form-error">{errors.address.message}</p>}
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label className="form-label">City</label>
            <input className="form-input" placeholder="Lagos" {...register("city")} />
            {errors.city && <p className="form-error">{errors.city.message}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">State</label>
            <input className="form-input" placeholder="Lagos State" {...register("state")} />
          </div>
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label className="form-label">Country</label>
            <input className="form-input" placeholder="Nigeria" {...register("country")} />
            {errors.country && <p className="form-error">{errors.country.message}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Company phone</label>
            <input className="form-input" placeholder="+234 800 000 0000" {...register("companyPhone")} />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">RC number</label>
          <input className="form-input" placeholder="RC 12345678" {...register("rcNumber")} />
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={pending}>
          {pending ? "Saving…" : "Save company details"}
        </button>
      </form>
    </div>
  );
};
