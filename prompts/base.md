# 🧠 Q&A Application

> *Notes*
>
> * ✅ Use the *latest packages*
> * 🪵 Always add *error logs* in /logs
> * 💬 Always save *prompts* in /prompts

---

## 📁 Project Setup

Create the app inside the following directory: `aa-qna`

```bash
npx create-next-app@latest aa-qna
```

---

## 🔄 User Flows

### Public User (No account stored), NO LOGIN

**route /**

1. *Home → Select Events → View List* (Default)
2. *Home → Select Events → Full Screen* (Presentation Mode / Slide)
3. *Home → Select Events → View List → Click Item → Go Full Screen*
4. *Home → Select Events → Toggle Default / Presentation Mode*
5. *Home → Select Events → Add Questions* (Nick Name, Question)
6. *Home → Toggle Light / Dark Mode*

### Admin (Stored in indexed db), HAS LOGIN

**route /login -> redirect to /**

1. *Home → CRUD Events → Event Name and Date* (if admin logged in, show buttons on the list)
2. *Home → Select Events → Full Screen* (Presentation Mode / Slide)
3. *Home → Select Events → View List → Click Item → Go Full Screen*
4. *Home → Select Events → Toggle Default / Presentation Mode*
6. *Home → Toggle Light / Dark Mode*

**Other pointers:**

1. Use `idb` npm
2. Has separate services and models

   * `app/(shared)/models/`
   * `app/(shared)/services/`

---

## 🎨 UI Theme & Colors

Using *Tailwind CSS color scheme*:

| Mode  | Background   | Foreground   | Accent     |
| ----- | ------------ | ------------ | ---------- |
| Light | bg-slate-100 | bg-slate-600 | bg-red-500 |
| Dark  | bg-slate-900 | bg-slate-300 | bg-red-500 |

---

## 🧹 UI Structure

### *Global Styles*

*File:* `app/globals.css`

```css
@layer utilities {
  .aa-btn {
    @apply flex items-center justify-center text-center min-w-24 h-10 rounded-sm \
           font-medium text-sm shadow hover:brightness-95 \
           hover:disabled:brightness-100 disabled:opacity-50;

    &.aa-btn-primary {
        @apply bg-red-500 text-white;
    }
    &.aa-btn-secondary {
        @apply bg-transparent border border-red-500 text-red-500;
    }
    &.aa-btn-tertiary {
        @apply bg-white text-black;
    }
  }

  .section {
    @apply min-h-screen py-12;
  }

  .container {
    @apply w-full max-w-4xl mx-auto px-6;
  }
}
```

---

## ⚛️ Components

### `app/(shared)/components/Button.tsx`

*Purpose:* Reusable button component extending HTML attributes.

*Variants:*

| Variant     | Class                    | Use Case                                |
| ----------- | ------------------------ | --------------------------------------- |
| *Primary*   | .aa-btn.aa-btn-primary   | Confirmation actions (Yes, Add, Submit) |
| *Secondary* | .aa-btn.aa-btn-secondary | Alternative actions                     |
| *Tertiary*  | .aa-btn.aa-btn-tertiary  | Neutral actions (Cancel, Back, No)      |

---

### `app/(shared)/components/Section.tsx`

*Structure:*

```tsx
<div className="section">
  <div className="container">
    {children}
  </div>
</div>
```

Extends HTML attributes props.

---

### `app/(shared)/components/Layout.tsx`

Used to wrap application content.

---

## 🧱 Layout & Pages

### `app/layout.tsx`

```tsx
<html>
  <body>
    <Layout>
      {children}
    </Layout>
  </body>
</html>
```

---

### `app/page.tsx` and other pages

```tsx
<Section>
  the content
</Section>
```

---

## 💡 Summary

* Consistent *UI structure* with reusable components.
* *Tailwind-based* color scheme with light/dark support.
* Organized *layout hierarchy* for clarity and scalability.
