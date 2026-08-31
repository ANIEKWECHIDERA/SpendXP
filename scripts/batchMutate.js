import "dotenv/config";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { adminDb } from "../server/firebaseAdmin.js";

const USER_ID = "n3Jwgi5I5SP5JMeRS6RIb9zeQRH2";
const FROM_DESCRIPTION = "RE";
const TO_DESCRIPTION = "PYT";
const AUTO_CONFIRM = process.argv.includes("--yes");

const formatPreviewRow = (docSnapshot) => {
  const data = docSnapshot.data();

  return {
    id: docSnapshot.id,
    date: data.date || "",
    type: data.type || "",
    category: data.category || "",
    amount: data.amount ?? "",
    currentDescription: data.description || "",
    nextDescription: TO_DESCRIPTION,
  };
};

const confirmMutation = async (count) => {
  if (AUTO_CONFIRM) {
    return true;
  }

  const rl = createInterface({ input, output });

  try {
    const answer = await rl.question(
      `\nMutate these ${count} transaction(s)? Type "y" to continue: `,
    );
    return answer.trim().toLowerCase() === "y";
  } finally {
    rl.close();
  }
};

async function mutateTransactions() {
  if (!adminDb) {
    throw new Error(
      "Firebase Admin is not initialized. Check the server Firebase Admin environment variables.",
    );
  }

  const snapshot = await adminDb
    .collection("transactions")
    .where("userId", "==", USER_ID)
    .where("description", "==", FROM_DESCRIPTION)
    .get();

  console.log(`Found ${snapshot.size} matching documents`);

  if (snapshot.empty) {
    console.log("No matching documents found. Nothing to update.");
    return;
  }

  console.table(snapshot.docs.map(formatPreviewRow));

  const shouldMutate = await confirmMutation(snapshot.size);

  if (!shouldMutate) {
    console.log("Mutation cancelled. No documents were updated.");
    return;
  }

  const batch = adminDb.batch();

  snapshot.docs.forEach((docSnapshot) => {
    batch.update(docSnapshot.ref, {
      description: TO_DESCRIPTION,
    });
  });

  await batch.commit();
  console.log(
    `Done. Updated ${snapshot.size} transaction(s) from "${FROM_DESCRIPTION}" to "${TO_DESCRIPTION}".`,
  );
}

mutateTransactions().catch((error) => {
  console.error("Failed to mutate transactions:", error);
  process.exitCode = 1;
});
