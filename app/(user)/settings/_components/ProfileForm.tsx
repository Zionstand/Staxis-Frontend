"use client";

import { useEffect, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Image from "next/image";
import { IconCamera } from "@tabler/icons-react";
import { useAuth } from "@/store/useAuth";
import api, { postData } from "@/lib/api";
import { toast } from "sonner";
import { ProfilePictureUpload } from "@/components/ProfilePictureUpload";
import { DEFAULT_PROFILE_IMAGE } from "@/constants";

const schema = z.object({
  firstName: z.string().min(2, "First name is required"),
  lastName: z.string().min(2, "Last name is required"),
  email: z.string().email("Invalid email address"),
  phoneNumber: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

export const ProfileForm = () => {
  const { user, setUser } = useAuth();
  const [pending, startTransition] = useTransition();
  const [photoPending, startPhotoTransition] = useTransition();
  const [profilePic, setProfilePic] = useState<string>(user?.image ?? "");
  const [showModal, setShowModal] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: "", lastName: "", email: "", phoneNumber: "",
      address: "", city: "", state: "", country: "",
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        firstName: user.firstName ?? "",
        lastName: user.lastName ?? "",
        email: user.email ?? "",
        phoneNumber: user.phoneNumber ?? "",
        address: user.address ?? "",
        city: user.city ?? "",
        state: user.state ?? "",
        country: user.country ?? "",
      });
      if (user.image) setProfilePic(user.image);
    }
  }, [user, reset]);

  const handleUpload = (croppedImage: string) => {
    if (!user) return;
    startPhotoTransition(async () => {
      const byteString = atob(croppedImage.split(",")[1]);
      const mimeString = croppedImage.split(",")[0].split(":")[1].split(";")[0];
      const ab = new ArrayBuffer(byteString.length);
      const ia = new Uint8Array(ab);
      for (let i = 0; i < byteString.length; i++) ia[i] = byteString.charCodeAt(i);
      const blob = new Blob([ab], { type: mimeString });
      const file = new File([blob], "profile-picture.jpg", { type: mimeString });
      const formData = new FormData();
      formData.append("file", file);
      try {
        const res = await api.post(`/upload/profile/${user.id}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        const imageUrl = res.data.imageUrl;
        setProfilePic(imageUrl);
        setUser({ ...user, image: imageUrl });
        toast.success(res.data.message ?? "Profile picture updated");
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (err: any) {
        toast.error(err?.response?.data?.message ?? "Upload failed");
      }
    });
  };

  const onSubmit = (values: FormValues) => {
    startTransition(async () => {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const data = await postData<{ user: any }>("/onboarding/profile", values);
        setUser(data.user);
        toast.success("Profile updated successfully");
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (err: any) {
        const message = err?.response?.data?.message ?? "Failed to update profile";
        toast.error(Array.isArray(message) ? message[0] : message);
      }
    });
  };

  return (
    <div className="card card-lg">
      <div className="card-header">
        <div className="card-title">Personal Profile</div>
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
        <div className="avatar-wrap">
          <div className="avatar-inner">
            <Image
              src={profilePic || DEFAULT_PROFILE_IMAGE}
              alt="Profile picture"
              width={116}
              height={116}
              className="avatar-img"
            />
            <button
              type="button"
              className="btn btn-ghost btn-sm avatar-edit"
              onClick={() => setShowModal(true)}
              disabled={photoPending || pending}
            >
              <IconCamera className="size-3.5" /> {photoPending ? "Uploading…" : "Edit"}
            </button>
          </div>
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label className="form-label">First name</label>
            <input className="form-input" placeholder="John" {...register("firstName")} />
            {errors.firstName && <p className="form-error">{errors.firstName.message}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Last name</label>
            <input className="form-input" placeholder="Doe" {...register("lastName")} />
            {errors.lastName && <p className="form-error">{errors.lastName.message}</p>}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Email address</label>
          <input className="form-input" type="email" placeholder="you@example.com" {...register("email")} />
          {errors.email && <p className="form-error">{errors.email.message}</p>}
        </div>

        <div className="form-group">
          <label className="form-label">Phone number</label>
          <input className="form-input" placeholder="+234 800 000 0000" {...register("phoneNumber")} />
        </div>

        <div className="form-group">
          <label className="form-label">Address</label>
          <input className="form-input" placeholder="14 Victoria Island" {...register("address")} />
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label className="form-label">City</label>
            <input className="form-input" placeholder="Lagos" {...register("city")} />
          </div>
          <div className="form-group">
            <label className="form-label">State</label>
            <input className="form-input" placeholder="Lagos State" {...register("state")} />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Country</label>
          <input className="form-input" placeholder="Nigeria" {...register("country")} />
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={pending}>
          {pending ? "Saving…" : "Save profile"}
        </button>
      </form>
    </div>
  );
};
