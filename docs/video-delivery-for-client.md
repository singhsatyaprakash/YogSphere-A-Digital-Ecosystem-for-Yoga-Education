# How Your Course Videos Are Protected & Delivered

**Prepared for:** Hari Om Yoga Vidya School, Rishikesh
**Date:** July 2026

This document explains, in plain language, how your course videos are stored, kept private, and played to students on the Hari Om Online platform — and the steps we take to make casual copying difficult.

---

## The Short Version

Only students who have **paid for a course** (or are viewing a lesson you've marked as a free preview) can watch its videos. The actual video file location is never revealed to the student's browser — every video is served through your own platform, which checks the student's account and purchase before a single second plays. On top of that, we add several layers of on-screen protection to discourage downloading and copying.

---

## 1. Where Your Videos Are Stored

Your videos are kept in **private cloud storage (Amazon Web Services)** that the public cannot reach directly. Only your platform can unlock them, using secure credentials that live on the server and are never exposed to visitors. Students never get a permanent link to a video file — so there is no fixed address they can copy, share, or paste into another browser.

---

## 2. How a Video Reaches a Paying Student

Every time a student presses play, the platform quietly runs through these checks before the video streams:

1. **Is the student logged in?** If not, the video will not play.
2. **Has the student purchased this course?** The platform confirms a completed payment on record. (Lessons you choose to mark as free previews are open to any logged-in student.)
3. **Only then** does the platform hand the browser a **temporary, expiring link** to the video — a private pass that stops working after about an hour and is created fresh each time a student opens a lesson.

Because that link is only created *after* the payment check — and expires on its own — access follows what each student has actually paid for, and a copied link quickly goes dead. The video itself is delivered over a fast global content network, so seeking, scrubbing, and resuming all work smoothly, exactly as students expect from any modern video player.

---

## 3. The Download Button Is Removed

The standard browser "download" option is removed from the video player, so students don't see an obvious way to save a copy while watching.

---

## 4. Right-Click Is Disabled

Across the entire website, the **right-click menu is switched off**. This stops the most common way people try to save a video or image — right-clicking on it and choosing "Save as." When a student right-clicks, nothing happens, keeping your content out of easy reach.

---

## 5. Developer / Inspection Shortcuts Are Blocked

Web browsers include built-in "developer tools" that technical users can open to inspect a page. To make this harder, the platform blocks the common keyboard shortcuts used to open these tools, including:

- **F12** — the main shortcut for opening developer tools
- **Ctrl/Cmd + Shift + I**, **Ctrl/Cmd + Shift + J**, **Ctrl/Cmd + Shift + C** — inspect element and console shortcuts
- **Ctrl/Cmd + U** — "view page source"
- **Ctrl/Cmd + S** — "save page"

When a student presses any of these, the shortcut simply doesn't work — adding another layer of friction that keeps casual users from poking around the page.

---

## 6. Your Content Never Appears in the Page's Data

Even the hidden technical data behind each course page is cleaned before it reaches the student's browser. The real video location is stripped out completely — student-facing pages only carry a simple "this lesson has a video" flag, never the file itself. So there is nothing sensitive to find, even for someone who goes looking.

---

## 7. You Stay in Full Control

From your private admin panel, you decide:

- Which video belongs to each lesson.
- Which lessons are free previews and which require payment.
- Who has access — access follows payment automatically, and is recorded in your payment history.

You can upload new videos, swap them, or attach existing ones to lessons at any time, all from the admin area — no technical work required on your side.

---

## In Summary

Your videos sit behind **multiple layers of protection working together**:

| Layer | What it does |
| --- | --- |
| Payment gate | Only paying students (or free-preview viewers) can play a video |
| Hidden source | The permanent video location is never sent to the browser |
| Expiring links | Each play gets a temporary link that dies after ~1 hour; a copied link stops working |
| No download button | The obvious "save video" option is removed |
| Right-click disabled | The easy "Save as" route is switched off site-wide |
| Blocked shortcuts | Developer-tool and view-source shortcuts don't work |
| Cleaned page data | No sensitive video details exist in the page for anyone to find |

Together, these keep your valuable course content protected and available only to the students who have paid for it — while giving them a smooth, professional viewing experience.
