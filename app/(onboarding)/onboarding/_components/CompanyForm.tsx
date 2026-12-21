"use client";

import { useTransition } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CompanySchema, CompanySchemaType } from "@/lib/zodSchema";
import { countries, states, industries, companySizes } from "@/constants";
import { Loader } from "@/components/Loader";
import api from "@/lib/api";
import { toast } from "sonner";
import * as RPNInput from "react-phone-number-input";
import {
  CountrySelect,
  FlagComponent,
  PhoneInput,
} from "@/components/PhoneNumberInput";

/** The company as `GET /user/me` returns it. */
export type SavedCompany = {
  id?: string;
  name?: string | null;
  websiteUrl?: string | null;
  industry?: string | null;
  companySize?: string | null;
  companyPhone?: string | null;
  logoUrl?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  rcNumber?: string | null;
};

const stripScheme = (url?: string | null) =>
  (url ?? "").replace(/^https?:\/\//i, "");

export const CompanyForm = ({
  initial,
  onNext,
  onBack,
}: {
  initial?: SavedCompany | null;
  onNext: (saved: SavedCompany) => void;
  onBack: () => void;
}) => {
  const [pending, startTransition] = useTransition();

  const form = useForm<CompanySchemaType>({
    resolver: zodResolver(CompanySchema),
    // Prefilled from what was already saved, so going Back never means typing
    // it all again. Most clients are in Nigeria, so that is the default.
    defaultValues: {
      companyName: initial?.name ?? "",
      website: stripScheme(initial?.websiteUrl),
      industry: initial?.industry ?? "",
      companySize: initial?.companySize ?? "",
      address: initial?.address ?? "",
      city: initial?.city ?? "",
      state: initial?.state ?? "",
      country: initial?.country || "Nigeria",
      companyPhone: initial?.companyPhone ?? "",
      rcNumber: initial?.rcNumber ?? "",
      logoUrl: initial?.logoUrl ?? "",
    },
  });

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = form;

  // Keep the optional section open if something in it failed validation.
  const optionalHasError = Boolean(
    errors.companyPhone || errors.state || errors.rcNumber,
  );

  function onSubmit(data: CompanySchemaType) {
    startTransition(async () => {
      try {
        await api.post("/onboarding/company", {
          companyName: data.companyName,
          website: data.website || undefined,
          industry: data.industry,
          companySize: data.companySize,
          address: data.address,
          city: data.city,
          state: data.state || undefined,
          country: data.country,
          companyPhone: data.companyPhone || undefined,
          rcNumber: data.rcNumber || undefined,
          logoUrl: data.logoUrl || undefined,
        });
        onNext({
          ...initial,
          name: data.companyName,
          websiteUrl: data.website ?? null,
          industry: data.industry,
          companySize: data.companySize,
          address: data.address,
          city: data.city,
          state: data.state ?? null,
          country: data.country,
          companyPhone: data.companyPhone ?? null,
          rcNumber: data.rcNumber ?? null,
          logoUrl: data.logoUrl ?? null,
        });
      } catch (error: unknown) {
        const message = (
          error as { response?: { data?: { message?: string | string[] } } }
        )?.response?.data?.message;
        toast.error(
          (Array.isArray(message) ? message[0] : message) ||
            "We couldn't save your organisation. Please try again.",
        );
      }
    });
  }

  return (
    <div>
      <div className="ob-form-head">
        <h2 className="ob-form-title">Your organisation</h2>
        <p className="ob-form-sub">
          Your business, school, church or NGO. Fields marked * are required.
        </p>
      </div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="form-group">
          <label className="form-label" htmlFor="ob-companyName">
            Organisation name <span className="req">*</span>
          </label>
          <input
            id="ob-companyName"
            className="form-input"
            placeholder="e.g. Grace Academy"
            autoComplete="organization"
            {...register("companyName")}
          />
          {errors.companyName && (
            <p className="form-error">{errors.companyName.message}</p>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="ob-website">
            Website
          </label>
          <div className="ob-input-group">
            <span className="ob-input-prefix">https://</span>
            <input
              id="ob-website"
              className="form-input"
              placeholder="example.com"
              inputMode="url"
              {...register("website")}
            />
          </div>
          <p className="ob-hint">
            The site we&apos;ll monitor and look after. Leave blank if you
            don&apos;t have one yet.
          </p>
          {errors.website && (
            <p className="form-error">{errors.website.message}</p>
          )}
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label className="form-label" htmlFor="ob-industry">
              Sector <span className="req">*</span>
            </label>
            <select
              id="ob-industry"
              className="form-select"
              {...register("industry")}
            >
              <option value="">Select sector</option>
              {industries.map((ind) => (
                <option key={ind} value={ind}>
                  {ind}
                </option>
              ))}
            </select>
            {errors.industry && (
              <p className="form-error">{errors.industry.message}</p>
            )}
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="ob-companySize">
              Number of staff <span className="req">*</span>
            </label>
            <select
              id="ob-companySize"
              className="form-select"
              {...register("companySize")}
            >
              <option value="">Select size</option>
              {companySizes.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
            {errors.companySize && (
              <p className="form-error">{errors.companySize.message}</p>
            )}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="ob-companyAddress">
            Office address <span className="req">*</span>
          </label>
          <input
            id="ob-companyAddress"
            className="form-input"
            placeholder="12 Example Street"
            autoComplete="street-address"
            {...register("address")}
          />
          {errors.address && (
            <p className="form-error">{errors.address.message}</p>
          )}
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label className="form-label" htmlFor="ob-companyCity">
              City <span className="req">*</span>
            </label>
            <input
              id="ob-companyCity"
              className="form-input"
              placeholder="Lagos"
              autoComplete="address-level2"
              {...register("city")}
            />
            {errors.city && <p className="form-error">{errors.city.message}</p>}
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="ob-companyCountry">
              Country <span className="req">*</span>
            </label>
            <select
              id="ob-companyCountry"
              className="form-select"
              {...register("country")}
            >
              <option value="">Select country</option>
              {countries.map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
            </select>
            {errors.country && (
              <p className="form-error">{errors.country.message}</p>
            )}
          </div>
        </div>

        <details className="ob-more" open={optionalHasError || undefined}>
          <summary>More details (optional)</summary>
          <div className="ob-more-body">
            <div className="form-group">
              <label className="form-label">Office phone</label>
              <Controller
                control={control}
                name="companyPhone"
                render={({ field }) => (
                  <RPNInput.default
                    className="ob-phone"
                    international
                    defaultCountry="NG"
                    flagComponent={FlagComponent}
                    countrySelectComponent={CountrySelect}
                    inputComponent={PhoneInput}
                    placeholder="+234 801 234 5678"
                    value={field.value}
                    onChange={(value) => field.onChange(value)}
                  />
                )}
              />
              {errors.companyPhone && (
                <p className="form-error">{errors.companyPhone.message}</p>
              )}
            </div>
            <div className="form-row-2">
              <div className="form-group">
                <label className="form-label" htmlFor="ob-companyState">
                  State
                </label>
                <select
                  id="ob-companyState"
                  className="form-select"
                  {...register("state")}
                >
                  <option value="">Select state</option>
                  {states.map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </select>
                {errors.state && (
                  <p className="form-error">{errors.state.message}</p>
                )}
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="ob-rcNumber">
                  RC or registration number
                </label>
                <input
                  id="ob-rcNumber"
                  className="form-input"
                  placeholder="RC123456"
                  {...register("rcNumber")}
                />
                {errors.rcNumber && (
                  <p className="form-error">{errors.rcNumber.message}</p>
                )}
              </div>
            </div>
          </div>
        </details>

        <div className="ob-actions">
          <button type="button" className="btn btn-ghost" onClick={onBack}>
            Back
          </button>
          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? <Loader text="Saving..." /> : "Continue to plans"}
          </button>
        </div>
      </form>
    </div>
  );
};
