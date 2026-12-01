import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import type { User } from "firebase/auth";
import { db, isFirebaseConfigured } from "@/lib/firebase";

export interface AdminRoleStatus {
  isAdmin: boolean;
  usertype: string | null;
  email: string | null;
  error?: string;
}

/**
 * Checks Firestore `users` collection for an email-based `usertype: "admin"` role.
 * Supports documents keyed by lowercase email (`users/name@domain.com`),
 * UID (`users/{uid}`), or auto-ID containing `{ email, usertype: "admin" }`.
 */
export async function checkAdminRole(user: User | null): Promise<AdminRoleStatus> {
  if (!user) {
    return { isAdmin: false, usertype: null, email: null };
  }

  const email = user.email?.trim().toLowerCase() ?? null;

  if (!isFirebaseConfigured || !db) {
    return { isAdmin: true, usertype: "admin", email };
  }

  try {
    // 1. Check document keyed by lowercase email: users/{email}
    if (email) {
      const emailSnap = await getDoc(doc(db, "users", email));
      if (emailSnap.exists()) {
        const usertype = String(emailSnap.data().usertype ?? "");
        return {
          isAdmin: usertype.toLowerCase() === "admin",
          usertype: usertype || null,
          email,
        };
      }
    }

    // 2. Check document keyed by UID: users/{uid}
    const uidSnap = await getDoc(doc(db, "users", user.uid));
    if (uidSnap.exists()) {
      const usertype = String(uidSnap.data().usertype ?? "");
      return {
        isAdmin: usertype.toLowerCase() === "admin",
        usertype: usertype || null,
        email,
      };
    }

    // 3. Fallback query by `email` field inside `users`
    if (email) {
      const q = query(collection(db, "users"), where("email", "==", email));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const usertype = String(snap.docs[0].data().usertype ?? "");
        return {
          isAdmin: usertype.toLowerCase() === "admin",
          usertype: usertype || null,
          email,
        };
      }
    }

    return { isAdmin: false, usertype: null, email };
  } catch (err) {
    return {
      isAdmin: false,
      usertype: null,
      email,
      error: err instanceof Error ? err.message : "Could not verify usertype in Firestore.",
    };
  }
}
