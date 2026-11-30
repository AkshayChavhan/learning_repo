"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { addPost } from "@/lib/posts";

// Simple: just log and return success
export async function basicAction(formData) {
  const title = formData.get("title")?.toString().trim();
  console.log("Server Action called with:", title);

  if (!title) {
    return { error: "Title is required" };
  }

  // Simulate DB save
  await new Promise(resolve => setTimeout(resolve, 500));

  return { success: true, message: `Saved: ${title}` };
}

// With validation, DB save, and revalidation
export async function createPost(formData) {
  const title = formData.get("title")?.toString().trim();
  const body = formData.get("body")?.toString().trim();

  // Validate
  if (!title || title.length < 3) {
    return { error: "Title must be at least 3 characters" };
  }
  if (!body || body.length < 10) {
    return { error: "Body must be at least 10 characters" };
  }

  // "Save" to memory (in real app, save to DB)
  const post = addPost(title, body);

  // Revalidate cache so users see the new post
  revalidatePath("/actions/server-actions");
  revalidateTag("posts");

  return { success: true, post };
}

// Delete action
export async function deletePost(id) {
  console.log("Deleting post:", id);

  // In real app, delete from DB
  // await db.post.delete({ where: { id } });

  revalidatePath("/actions/server-actions");
  revalidateTag("posts");

  return { success: true, message: "Post deleted" };
}

// Action that redirects after success
export async function loginDemo(formData) {
  const username = formData.get("username")?.toString();
  const password = formData.get("password")?.toString();

  // Simulate auth check
  if (username === "demo" && password === "password") {
    // Redirect after success
    redirect("/actions/server-actions?loggedIn=true");
  }

  return { error: "Invalid credentials" };
}

// Simulate email subscription
export async function subscribeEmail(formData) {
  const email = formData.get("email")?.toString().trim();

  // Validate
  if (!email || !email.includes("@")) {
    return { error: "Invalid email" };
  }

  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 800));

  return {
    success: true,
    message: `Subscribed: ${email}`
  };
}
