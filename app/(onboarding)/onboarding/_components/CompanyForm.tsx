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

export const CompanyForm = ({
  onNext,
  onBack,
}: {
  onNext: (data: any) => void;
  onBack: () => void;
}) => {
  const [pending, startTransition] = useTransition();

  const form = useForm<CompanySchemaType>({
    resolver: zodResolver(CompanySchema),
    defaultValues: {
      companyName: "",
      website: "",
      industry: "",
      companySize: "",
      address: "",
      city: "",
      state: "",
      country: "",
      companyPhone: "",
      rcNumber: "",
      logoUrl: "",
    },
  });

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = form;

  function onSubmit(data: CompanySchemaType) {
    startTransition(async () => {
      try {
        const res = await api.post("/onboarding/company", {
          companyName: data.companyName,
          website: data.website,
          industry: data.industry,
          companySize: data.companySize,
          address: data.address,
          city: data.city,
          state: data.state,
          country: data.country,
          companyPhone: data.companyPhone,
          rcNumber: data.rcNumber,
          logoUrl: data.logoUrl,
        });
        toast.success(res.data.message);
        onNext(data);
      } catch (error: any) {
        toast.error(error?.response?.data?.message || "Failed to save company info");
      }
    });
  }

  return (
    <div>
      <div className="ob-form-head">
        <h2 className="ob-form-title">Business Info</h2>
        <p className="ob-form-sub">Tell us about your organization.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Company Name */}
        <div className="form-group">
          <label className="form-label" htmlFor="ob-companyName">
            Company Name <span className="req">*</span>
          </label>
          <input
            id="ob-companyName"
            className="form-input"
            placeholder="ZDT Solutions"
            {...register("companyName")}
          />
          {errors.companyName && (
            <p className="form-error">{errors.companyName.message}</p>
          )}
        </div>

        {/* Website */}
        <div className="form-group">
          <label className="form-label" htmlFor="ob-website">
            Website URL
          </label>
          <div className="ob-input-group">
            <span className="ob-input-prefix">https://</span>
            <input
              id="ob-website"
              className="form-input"
              placeholder="example.com"
              {...register("website")}
            />
          </div>
          {errors.website && (
            <p className="form-error">{errors.website.message}</p>
          )}
        </div>

        <div className="form-row-2">
          {/* Industry */}
          <div className="form-group">
            <label className="form-label" htmlFor="ob-industry">
              Industry <span className="req">*</span>
            </label>
            <select
              id="ob-industry"
              className="form-select"
              {...register("industry")}
            >
              <option value="">Select industry</option>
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

          {/* Company Size */}
          <div className="form-group">
            <label className="form-label" htmlFor="ob-companySize">
              Company Size <span className="req">*</span>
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

        {/* Company Phone */}
        <div className="form-group">
          <label className="form-label">Company Phone Number</label>
          <Controller
            control={control}
            name="companyPhone"
            render={({ field }) => (
              <RPNInput.default
                className="ob-phone"
                international
                flagComponent={FlagComponent}
                countrySelectComponent={CountrySelect}
                inputComponent={PhoneInput}
                placeholder="+2348012345679"
                value={field.value}
                onChange={(value) => field.onChange(value)}
              />
            )}
          />
          {errors.companyPhone && (
            <p className="form-error">{errors.companyPhone.message}</p>
          )}
        </div>

        {/* Address */}
        <div className="form-group">
          <label className="form-label" htmlFor="ob-companyAddress">
            Office Address <span className="req">*</span>
          </label>
          <input
            id="ob-companyAddress"
            className="form-input"
            placeholder="123 Example Street"
            {...register("address")}
          />
          {errors.address && (
            <p className="form-error">{errors.address.message}</p>
          )}
        </div>

        <div className="form-row-2">
          {/* City */}
          <div className="form-group">
            <label className="form-label" htmlFor="ob-companyCity">
              City <span className="req">*</span>
            </label>
            <input
              id="ob-companyCity"
              className="form-input"
              placeholder="Lagos"
              {...register("city")}
            />
            {errors.city && <p className="form-error">{errors.city.message}</p>}
          </div>

          {/* State */}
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
        </div>

        <div className="form-row-2">
          {/* Country */}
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

          {/* RC Number */}
          <div className="form-group">
            <label className="form-label" htmlFor="ob-rcNumber">
              RC Number
            </label>
            <input
              id="ob-rcNumber"
              className="form-input"
              placeholder="RC123456 (optional)"
              {...register("rcNumber")}
            />
            {errors.rcNumber && (
              <p className="form-error">{errors.rcNumber.message}</p>
            )}
          </div>
        </div>

        <div className="ob-actions">
          <button type="button" className="btn btn-ghost" onClick={onBack}>
            Back
          </button>
          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? <Loader text="Saving..." /> : "Next"}
          </button>
        </div>
      </form>
    </div>
  );
};
