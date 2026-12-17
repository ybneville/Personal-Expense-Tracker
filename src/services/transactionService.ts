
import { supabase } from "./supabase";

export interface DatabaseTransaction {
  id: string;
  user_id: string;
  title: string;
  amount: number;
  type: "income" | "expense";
  category: string | null;
  transaction_date: string;
  created_at: string;
}

// Retrieve transactions belonging to the signed-in user.
export async function getTransactions() {
  const { data, error } = await supabase
    .from("transactions")
    .select("*")
    .order("transaction_date", { ascending: false });

  if (error) throw error;

  return data as DatabaseTransaction[];
}

// Add a new transaction.
export async function addTransaction(
  transaction: {
    title: string;
    amount: number;
    type: "income" | "expense";
    category: string;
    transaction_date: string;
  }
) {
  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError) throw userError;

  if (!userData.user) {
    throw new Error("You must be logged in.");
  }

  const { data, error } = await supabase
    .from("transactions")
    .insert({
      ...transaction,
      user_id: userData.user.id,
    })
    .select()
    .single();

  if (error) throw error;

  return data as DatabaseTransaction;
}

// Update an existing transaction.
export async function updateTransaction(
  id: string,
  transaction: {
    title: string;
    amount: number;
    type: "income" | "expense";
    category: string;
  }
) {
  const { data, error } = await supabase
    .from("transactions")
    .update(transaction)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  return data as DatabaseTransaction;
}

// Delete a transaction.
export async function deleteTransaction(id: string) {
  const { error } = await supabase
    .from("transactions")
    .delete()
    .eq("id", id);

  if (error) throw error;
}
