# Security Specification for VibeSpace

## Data Invariants
- Users can only edit their own profile.
- Posts can only be deleted by the author.
- Likes and Comments must be tied to a valid post.
- Notifications are private to the recipient.
- Users cannot "follow" themselves.
- Timestamps must be server-generated.

## The Dirty Dozen Payloads (Rejection Targets)
1. **Identity Spoofing**: Attempting to create a post with `authorId` of another user.
2. **PII Leak**: Unauthenticated user attempting to read a user's full profile (including email).
3. **Ghost Update**: Adding an `isAdmin` field to a user profile update.
4. **ID Poisoning**: Injecting a 2KB string as a message ID.
5. **State Shortcut**: Directly incrementing `likesCount` on a post without adding a document to the `likes` subcollection.
6. **Orphaned Write**: Creating a comment for a post ID that doesn't exist.
7. **Social Engineering**: Following yourself or spoofing `followerId`.
8. **Malicious Content**: Injecting a massive (1MB) string into the `bio` field.
9. **Timestamp Fraud**: Sending a future `createdAt` date from the client.
10. **Notification Hijack**: Reading another user's notifications.
11. **Shadow Edit**: Modifying a post's `authorId` after creation.
12. **Comment Spoofing**: Editing someone else's comment.

## Rules Draft Strategy
Using a "Master Gate" pattern and strict `isValid[Entity]` helpers.
- `isValidUser`
- `isValidPost`
- `isValidComment`
- `isValidNotification`
- `isValidFollow`
