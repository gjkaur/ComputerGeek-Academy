# ComputerGeek Academy: trainer profile site

A one-page site for Dr. Gurinderjeet Kaur, Corporate Technical Trainer and Generative AI Instructor. It is a static page built with Vite and deployed on Vercel.

- Page content: `index.html`
- Downloadable profile: `public/Gurinderjeet-Kaur-Trainer-Profile.pdf`
  - The PDF is generated in the GrowSocial project with `node scripts/render-trainer-profile.mjs` (output: `output/brand/trainer-profile.pdf`).
  - Copy it here after every change.

```bash
npm install
npm run dev      # local preview
npm run build    # outputs dist/
```

## The previous site (LMS)

The full course platform has been archived. It had a course store, student and admin areas, Supabase auth and the Python Code Lab. You can find it in three places:

- Git branch `archive/lms-site-2026-11-27`
- Tag `lms-archive-2026-11-27`
- `D:\ComputerGeekAcademy-LMS-archive-2026-11-27.zip`

To restore it:

```bash
git checkout lms-archive-2026-11-27
```
