"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as RPNInput from "react-phone-number-input";
import {
  CountrySelect,
  FlagComponent,
  PhoneInput,
} from "@/components/PhoneNumberInput";
import {
  OnboardingProfileSchema,
  OnboardingProfileSchemaType,
} from "@/lib/zodSchema";
import { useAuth } from "@/store/useAuth";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import api from "@/lib/api";
import { Loader } from "@/components/Loader";

/**
 * Step 1. Only what we need to start working with someone: their name and a
 * phone number to reach them on. Photo and home address were here before; they
 * are optional on the backend and stay editable in Settings, so asking for them
 * before a client has seen a price only made the form longer.
 */
export const ProfileForm = ({ onNext }: { onNext: (data: unknown) => void }) => {
  const { user } = useAuth();
  const setUser = useAuth((s) => s.setUser);
  const [pending, setPending] = useState(false);

  const form = useForm<OnboardingProfileSchemaType>({
    resolver: zodResolver(OnboardingProfileSchema),
    defaultValues: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email || "",
      phoneNumber: user?.phoneNumber || "",
    },
  });

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = form;

  useEffect(() => {
    if (user) {
      form.reset({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phoneNumber: user.phoneNumber || "",
      });
    }
  }, [user, form]);

  async function onSubmit(data: OnboardingProfileSchemaType) {
    setPending(true);
    try {
      // Fields left out are left unchanged by the backend.
      const res = await api.post("/onboarding/profile", {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phoneNumber: data.phoneNumber || undefined,
      });
      const updatedUser = res?.data?.user;
      setUser(updatedUser);
      onNext(updatedUser);
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      toast.error(message || "We couldn't save your details. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <div className="ob-form-head">
        <h2 className="ob-form-title">Let&apos;s get started</h2>
        <p className="ob-form-sub">
          Tell us who we&apos;ll be working with.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="form-row-2">
          <div className="form-group">
            <label className="form-label" htmlFor="ob-firstName">
              First name <span className="req">*</span>
            </label>
            <input
              id="ob-firstName"
              className="form-input"
              placeholder="Adaeze"
              autoComplete="given-name"
              {...register("firstName")}
            />
            {errors.firstName && (
              <p className="form-error">{errors.firstName.message}</p>
            )}
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="ob-lastName">
              Last name <span className="req">*</span>
            </label>
            <input
              id="ob-lastName"
              className="form-input"
              placeholder="Okafor"
              autoComplete="family-name"
              {...register("lastName")}
            />
            {errors.lastName && (
              <p className="form-error">{errors.lastName.message}</p>
            )}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Phone number</label>
          <Controller
            control={control}
            name="phoneNumber"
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
          <p className="ob-hint">
            So we can reach you quickly when something needs your attention.
          </p>
          {errors.phoneNumber && (
            <p className="form-error">{errors.phoneNumber.message}</p>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="ob-email">
            Sign-in email
          </label>
          <input
            id="ob-email"
            className="form-input"
            readOnly
            aria-readonly="true"
            {...register("email")}
          />
          <p className="ob-hint">
            You can change this later in Settings.
          </p>
          {errors.email && <p className="form-error">{errors.email.message}</p>}
        </div>

        <div className="ob-actions">
          <span />
          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? <Loader text="Saving..." /> : "Continue"}
          </button>
        </div>
      </form>
    </div>
  );
};
