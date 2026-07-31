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
import { useEffect, useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import api from "@/lib/api";
import { ProfilePictureUpload } from "@/components/ProfilePictureUpload";
import Image from "next/image";
import { countries, DEFAULT_PROFILE_IMAGE, states } from "@/constants";
import { Loader } from "@/components/Loader";
import { IconCamera } from "@tabler/icons-react";
import Link from "next/link";
import { Country, State, City } from "country-state-city";

export const ProfileForm = ({ onNext }: { onNext: (data: any) => void }) => {
  const { user } = useAuth();
  const setUser = useAuth((s) => s.setUser);

  const [pending, setPending] = useState(false);
  const [profilePic, setProfilePic] = useState<string>(user?.image || "");
  const [showModal, setShowModal] = useState(false);

  const [photoPending, startPhotoTransition] = useTransition();

  const form = useForm<OnboardingProfileSchemaType>({
    resolver: zodResolver(OnboardingProfileSchema),
    defaultValues: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email || "",
      address: user?.address || "",
      phoneNumber: user?.phoneNumber || "",
      city: user?.city || "",
      state: user?.state || "",
      country: user?.country || "",
      image: user?.image || "",
    },
  });

  const {
    register,
    control,
    watch,
    setValue,
    handleSubmit,
    formState: { errors },
  } = form;

  // 1. Fetch all countries once (memoized for performance)
  const allCountries = useMemo(() => Country.getAllCountries(), []);

  // 2. Watch selected country and state
  const selectedCountryCode = watch("country"); // Stores ISO code (e.g. "US", "NG")
  const selectedStateCode = watch("state"); // Stores ISO code (e.g. "CA", "LA")

  // 3. Derive states dynamically based on selected country
  const availableStates = useMemo(() => {
    if (!selectedCountryCode) return [];
    return State.getStatesOfCountry(selectedCountryCode);
  }, [selectedCountryCode]);

  // 4. Reset child fields when parent changes
  useEffect(() => {
    // If country changes, check if current state is valid for new country
    const isValidState = availableStates.some(
      (s) => s.isoCode === selectedStateCode,
    );
    if (!isValidState) {
      setValue("state", "");
      setValue("city", "");
    }
  }, [selectedCountryCode, availableStates, selectedStateCode, setValue]);

  const imageValue = watch("image");

  useEffect(() => {
    if (user) {
      form.reset({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        address: user.address || "",
        phoneNumber: user.phoneNumber || "",
        city: user.city || "",
        state: user.state || "",
        country: user.country || "",
        image: user.image || "",
      });
    }
  }, [user, form]);

  const handleUpload = (croppedImage: string) => {
    setProfilePic(croppedImage);

    if (!user) {
      toast.error("User not found");
      return;
    }

    startPhotoTransition(async () => {
      // Convert base64 → File
      const byteString = atob(croppedImage.split(",")[1]);
      const mimeString = croppedImage.split(",")[0].split(":")[1].split(";")[0];
      const ab = new ArrayBuffer(byteString.length);
      const ia = new Uint8Array(ab);
      for (let i = 0; i < byteString.length; i++)
        ia[i] = byteString.charCodeAt(i);
      const blob = new Blob([ab], { type: mimeString });
      const file = new File([blob], "profile-picture.jpg", {
        type: mimeString,
      });

      const formData = new FormData();
      formData.append("file", file);

      try {
        const res = await api.post(`/upload/profile/${user?.id}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        const imageUrl = res.data.imageUrl;

        toast.success(res.data.message);

        // update preview
        setProfilePic(imageUrl);

        // ✅ update auth store (SAFE)
        setUser({
          ...user,
          image: imageUrl,
        });
      } catch (error: any) {
        toast.error(error.response?.data?.message || "Upload failed");
      }
    });
  };

  async function onSubmit(data: OnboardingProfileSchemaType) {
    setPending(true);

    // Safely resolve full country name if an ISO code was provided
    const countryObj = data.country
      ? Country.getCountryByCode(data.country)
      : undefined;

    // Safely resolve full state name only if both state and country exist
    const stateObj =
      data.state && data.country
        ? State.getStateByCodeAndCountry(data.state, data.country)
        : undefined;

    const payload = {
      ...data,
      country: countryObj?.name || data.country || "",
      state: stateObj?.name || data.state || "",
    };
    try {
      const res = await api.post("/onboarding/profile", payload);
      const updatedUser = res?.data?.user;
      setUser(updatedUser);
      toast.success(res?.data?.message);
      onNext(updatedUser);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Internal server error");
    } finally {
      setPending(false);
    }
  }

  useEffect(() => {
    if (user?.image) setProfilePic(user?.image);
  }, [user]);

  return (
    <div>
      <div className="ob-form-head">
        <h2 className="ob-form-title">Let&apos;s get started</h2>
        <p className="ob-form-sub">
          First, tell us who we&apos;ll be working with.
        </p>
      </div>

      <ProfilePictureUpload
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onUpload={(cropped) => {
          setShowModal(false);
          handleUpload(cropped);
        }}
        currentImage={user?.image}
      />

      <form onSubmit={handleSubmit(onSubmit)}>
        <input type="hidden" {...register("image")} />

        <div className="ob-avatar-wrap">
          <div className="ob-avatar-inner">
            <Image
              src={profilePic || imageValue || DEFAULT_PROFILE_IMAGE}
              alt="User profile picture"
              width={116}
              height={116}
              className="ob-avatar-img"
            />
            <button
              type="button"
              className="btn btn-ghost btn-sm ob-avatar-edit"
              onClick={() => setShowModal(true)}
              disabled={photoPending || pending}
            >
              {photoPending ? (
                <Loader text="" />
              ) : (
                <>
                  <IconCamera /> Edit
                </>
              )}
            </button>
          </div>
        </div>
        {errors.image && <p className="form-error">{errors.image.message}</p>}

        <div className="form-row-2">
          <div className="form-group">
            <label className="form-label" htmlFor="ob-firstName">
              First Name <span className="req">*</span>
            </label>
            <input
              id="ob-firstName"
              className="form-input"
              placeholder="John"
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
              placeholder="Doe"
              {...register("lastName")}
            />
            {errors.lastName && (
              <p className="form-error">{errors.lastName.message}</p>
            )}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="ob-email">
            Email <span className="req">*</span>
          </label>
          <input
            id="ob-email"
            className="form-input"
            placeholder="johndoe@example.com"
            {...register("email")}
          />
          {errors.email && <p className="form-error">{errors.email.message}</p>}
        </div>

        <div className="form-group">
          <label className="form-label">Phone Number</label>
          <Controller
            control={control}
            name="phoneNumber"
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
          {errors.phoneNumber && (
            <p className="form-error">{errors.phoneNumber.message}</p>
          )}
        </div>

        <div className="form-row-2">
          {/* Country Select */}
          <div className="form-group">
            <label className="form-label" htmlFor="ob-country">
              Country <span className="req">*</span>
            </label>
            <select
              id="ob-country"
              className="form-select"
              {...register("country")}
            >
              <option value="">Select country</option>
              {allCountries.map((c) => (
                <option key={c.isoCode} value={c.isoCode}>
                  {c.flag} {c.name}
                </option>
              ))}
            </select>
            {errors.country && (
              <p className="form-error">{errors.country.message}</p>
            )}
          </div>

          {/* State Select / Input */}
          <div className="form-group">
            <label className="form-label" htmlFor="ob-state">
              State / Region
            </label>
            {availableStates.length > 0 ? (
              <select
                id="ob-state"
                className="form-select"
                disabled={!selectedCountryCode}
                {...register("state")}
              >
                <option value="">
                  {selectedCountryCode
                    ? "Select state"
                    : "Select country first"}
                </option>
                {availableStates.map((s) => (
                  <option key={s.isoCode} value={s.isoCode}>
                    {s.name}
                  </option>
                ))}
              </select>
            ) : (
              // Fallback text input if selected country has no listed states
              <input
                id="ob-state"
                className="form-input"
                placeholder={
                  selectedCountryCode
                    ? "Enter state/region"
                    : "Select country first"
                }
                disabled={!selectedCountryCode}
                {...register("state")}
              />
            )}
            {errors.state && (
              <p className="form-error">{errors.state.message}</p>
            )}
          </div>
        </div>

        <div className="form-row-2">
          {/* Address */}
          <div className="form-group">
            <label className="form-label" htmlFor="ob-address">
              Address
            </label>
            <input
              id="ob-address"
              className="form-input"
              placeholder="Enter complete address"
              {...register("address")}
            />
            {errors.address && (
              <p className="form-error">{errors.address.message}</p>
            )}
          </div>

          {/* City (Text Input or Optional Dynamic Dropdown) */}
          <div className="form-group">
            <label className="form-label" htmlFor="ob-city">
              City
            </label>
            <input
              id="ob-city"
              className="form-input"
              placeholder="Enter city"
              {...register("city")}
            />
            {errors.city && <p className="form-error">{errors.city.message}</p>}
          </div>
        </div>

        <div className="ob-actions">
          <Link href="/dashboard" className="btn btn-ghost">
            Skip
          </Link>
          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? <Loader text="Loading..." /> : "Continue"}
          </button>
        </div>
      </form>
    </div>
  );
};
