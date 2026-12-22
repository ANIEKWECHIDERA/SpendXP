import { collection, doc, runTransaction } from "firebase/firestore";
import { db } from "../firebase-config";

const effect = (type, amount) => (type === "expense" ? -amount : amount);

export async function createAccountTransaction(userId, accountId, data, toAccountAmount, transactionId) {
  const accountRef = doc(db, "users", userId, "wealthEntries", accountId);
  const transactionRef = transactionId ? doc(db, "transactions", transactionId) : doc(collection(db, "transactions"));
  return runTransaction(db, async (tx) => {
    if (transactionId && (await tx.get(transactionRef)).exists()) return false;
    const snapshot = await tx.get(accountRef);
    if (!snapshot.exists() || snapshot.data().kind !== "asset") throw new Error("The selected account is no longer available.");
    const account = snapshot.data();
    const accountAmount = toAccountAmount(data.amount, account.currency);
    if (!Number.isFinite(accountAmount) || accountAmount <= 0) throw new Error("Enter a valid amount greater than zero.");
    const nextBalance = Number(account.amount) + effect(data.type, accountAmount);
    if (!Number.isFinite(nextBalance) || nextBalance < 0) throw new Error("This expense exceeds the selected account balance.");
    tx.update(accountRef, { amount: nextBalance, hasLinkedTransactions: true });
    tx.set(transactionRef, { ...data, accountId, accountName: account.name, accountCurrency: account.currency, accountAmount });
    return true;
  });
}

export async function updateAccountTransaction(userId, transactionId, changes, toAccountAmount, keepAmount = false) {
  if (!Number.isFinite(changes.amount) || changes.amount <= 0) throw new Error("Enter a valid amount greater than zero.");
  const transactionRef = doc(db, "transactions", transactionId);
  await runTransaction(db, async (tx) => {
    const snapshot = await tx.get(transactionRef);
    if (!snapshot.exists() || snapshot.data().userId !== userId) throw new Error("Transaction no longer exists.");
    const original = snapshot.data();
    if (original.accountId) {
      const accountRef = doc(db, "users", userId, "wealthEntries", original.accountId);
      const accountSnapshot = await tx.get(accountRef);
      if (!accountSnapshot.exists()) throw new Error("The linked account no longer exists; its balance cannot be updated.");
      const account = accountSnapshot.data();
      if (account.currency !== original.accountCurrency || !Number.isFinite(original.accountAmount)) throw new Error("The linked account currency or transaction data has changed; this transaction cannot be updated safely.");
      const accountAmount = keepAmount ? original.accountAmount : toAccountAmount(changes.amount, account.currency);
      const nextBalance = Number(account.amount) - effect(original.type, original.accountAmount) + effect(original.type, accountAmount);
      if (!Number.isFinite(nextBalance) || nextBalance < 0) throw new Error("This change would make the account balance negative.");
      tx.update(accountRef, { amount: nextBalance });
      tx.update(transactionRef, { ...changes, accountAmount });
    } else {
      tx.update(transactionRef, changes);
    }
  });
}

export async function deleteAccountTransaction(userId, transactionId) {
  const transactionRef = doc(db, "transactions", transactionId);
  await runTransaction(db, async (tx) => {
    const snapshot = await tx.get(transactionRef);
    if (!snapshot.exists() || snapshot.data().userId !== userId) throw new Error("Transaction no longer exists.");
    const original = snapshot.data();
    if (original.accountId) {
      const accountRef = doc(db, "users", userId, "wealthEntries", original.accountId);
      const accountSnapshot = await tx.get(accountRef);
      if (!accountSnapshot.exists() || accountSnapshot.data().currency !== original.accountCurrency || !Number.isFinite(original.accountAmount)) throw new Error("The linked account is unavailable or its currency has changed; the transaction cannot be safely deleted.");
      const nextBalance = Number(accountSnapshot.data().amount) - effect(original.type, original.accountAmount);
      if (!Number.isFinite(nextBalance) || nextBalance < 0) throw new Error("Deleting this income would make the account balance negative.");
      tx.update(accountRef, { amount: nextBalance });
    }
    tx.delete(transactionRef);
  });
}
