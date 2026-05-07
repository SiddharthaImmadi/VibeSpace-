import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy, 
  limit, 
  getDocs, 
  serverTimestamp, 
  increment,
  runTransaction,
  writeBatch
} from "firebase/firestore";
import { db } from "../lib/firebase";
import { handleFirestoreError, OperationType } from "../lib/error-handler";

export interface Post {
  id?: string;
  authorId: string;
  authorUsername: string;
  authorPhotoURL?: string;
  content: string;
  mediaUrl?: string;
  likesCount: number;
  commentsCount: number;
  createdAt: any;
  updatedAt: any;
}

export const PostService = {
  async createPost(userId: string, username: string, photoURL: string, content: string, mediaUrl?: string) {
    const path = "posts";
    try {
      const docRef = await addDoc(collection(db, path), {
        authorId: userId,
        authorUsername: username,
        authorPhotoURL: photoURL,
        content,
        mediaUrl: mediaUrl || null,
        likesCount: 0,
        commentsCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async getPosts(limitCount = 20) {
    const path = "posts";
    try {
      const q = query(collection(db, path), orderBy("createdAt", "desc"), limit(limitCount));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  },

  async likePost(postId: string, userId: string, authorId: string) {
    const likePath = `posts/${postId}/likes/${userId}`;
    const postPath = `posts/${postId}`;
    const notificationPath = `users/${authorId}/notifications`;

    try {
      await runTransaction(db, async (transaction) => {
        const likeDoc = await transaction.get(doc(db, likePath));
        if (likeDoc.exists()) return; // Already liked

        transaction.set(doc(db, likePath), { createdAt: serverTimestamp() });
        transaction.update(doc(db, postPath), { 
          likesCount: increment(1),
          updatedAt: serverTimestamp() 
        });

        if (userId !== authorId) {
          const notifRef = doc(collection(db, notificationPath));
          transaction.set(notifRef, {
            type: "like",
            senderId: userId,
            postId: postId,
            read: false,
            createdAt: serverTimestamp()
          });
        }
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, postPath);
    }
  },

  async deletePost(postId: string) {
    const path = `posts/${postId}`;
    try {
      await deleteDoc(doc(db, path));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }
};
