
import { supabase } from "./supabase";

export interface Category {
  id: string;
  user_id: string;
  name: string;
  type: "income" | "expense";
  created_at: string;
}

export async function getCategories() {
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("name", { ascending: true });

  if (error) throw error;

  return data as Category[];
}

export async function addCategory(category: {
  name: string;
  type: "income" | "expense";
}) {
  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError) throw userError;

  if (!userData.user) {
    throw new Error("You must be logged in.");
  }

  const { data, error } = await supabase
    .from("categories")
    .insert({
      name: category.name.trim(),
      type: category.type,
      user_id: userData.user.id,
    })
    .select()
    .single();

  if (error) throw error;

  return data as Category;
}

export async function updateCategory(
  id: string,
  category: {
    name: string;
    type: "income" | "expense";
  }
) {
  const { data, error } = await supabase
    .from("categories")
    .update({
      name: category.name.trim(),
      type: category.type,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  return data as Category;
}

export async function deleteCategory(id: string) {
  const { error } = await supabase
    .from("categories")
    .delete()
    .eq("id", id);

  if (error) throw error;
}
