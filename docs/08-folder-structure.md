# FOLDER STRUCTURE
## SIARAT - Sistem Informasi Administrasi Rapat Komisi III DPRD Kota Ambon

### 8.1 Project Root Structure

```
siarat/
├── .env                          # Environment variables
├── .env.example                  # Example env
├── .gitignore
├── .eslintrc.cjs                 # ESLint config
├── .prettierrc                   # Prettier config
├── tsconfig.json                 # TypeScript config
├── tsconfig.node.json
├── vite.config.ts                # Vite configuration
├── tailwind.config.ts            # TailwindCSS configuration
├── postcss.config.js             # PostCSS config
├── components.json               # Shadcn UI config
├── package.json
├── index.html
│
├── docs/                         # Documentation
│   ├── 01-analisis-sistem.md
│   ├── 02-requirement.md
│   ├── 03-use-case.md
│   ├── 04-flowchart.md
│   ├── 05-activity-diagram.md
│   ├── 06-erd.md
│   ├── 07-database-schema.md
│   └── 08-folder-structure.md
│
├── public/                       # Static assets
│   └── favicon.svg
│
├── src/
│   ├── main.tsx                  # Entry point
│   ├── App.tsx                   # Root component
│   ├── index.css                 # Global styles
│   ├── vite-env.d.ts             # Vite type declarations
│   │
│   ├── config/                   # Configuration
│   │   ├── index.ts
│   │   ├── supabase.ts           # Supabase client init
│   │   ├── constants.ts          # App constants
│   │   └── routes.ts             # Route definitions
│   │
│   ├── types/                    # TypeScript types
│   │   ├── index.ts              # Re-exports
│   │   ├── database.ts           # Supabase database types
│   │   ├── rapat.ts
│   │   ├── tindak-lanjut.ts
│   │   ├── user.ts
│   │   ├── master-data.ts
│   │   └── komentar.ts
│   │
│   ├── lib/                      # Utility functions
│   │   ├── utils.ts              # Shadcn cn() helper
│   │   ├── format.ts             # Date, currency, number formatters
│   │   ├── validators.ts         # Custom Zod schemas
│   │   └── storage.ts            # Supabase Storage helpers
│   │
│   ├── hooks/                    # Custom React hooks
│   │   ├── useAuth.ts
│   │   ├── useDebounce.ts
│   │   ├── useMediaQuery.ts
│   │   ├── usePermissions.ts
│   │   └── queries/              # TanStack Query hooks
│   │       ├── useRapat.ts
│   │       ├── useTindakLanjut.ts
│   │       ├── useUser.ts
│   │       ├── useDashboard.ts
│   │       ├── useMasterData.ts
│   │       ├── useKomentar.ts
│   │       ├── useNotifikasi.ts
│   │       └── useTimeline.ts
│   │
│   ├── stores/                   # Zustand stores
│   │   ├── authStore.ts
│   │   ├── sidebarStore.ts
│   │   ├── themeStore.ts
│   │   └── notificationStore.ts
│   │
│   ├── components/               # UI Components
│   │   ├── ui/                   # Shadcn UI components
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── label.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   ├── select.tsx
│   │   │   ├── table.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── avatar.tsx
│   │   │   ├── toast.tsx
│   │   │   ├── toaster.tsx
│   │   │   ├── sheet.tsx
│   │   │   ├── separator.tsx
│   │   │   ├── scroll-area.tsx
│   │   │   ├── tooltip.tsx
│   │   │   ├── popover.tsx
│   │   │   ├── calendar.tsx
│   │   │   ├── progress.tsx
│   │   │   ├── skeleton.tsx
│   │   │   ├── textarea.tsx
│   │   │   ├── switch.tsx
│   │   │   ├── checkbox.tsx
│   │   │   ├── radio-group.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── alert-dialog.tsx
│   │   │   ├── command.tsx
│   │   │   └── form.tsx
│   │   │
│   │   ├── layout/              # Layout components
│   │   │   ├── AppLayout.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── MainContent.tsx
│   │   │   └── Breadcrumb.tsx
│   │   │
│   │   ├── shared/              # Shared reusable components
│   │   │   ├── DataTable.tsx
│   │   │   ├── SearchInput.tsx
│   │   │   ├── FilterBar.tsx
│   │   │   ├── Pagination.tsx
│   │   │   ├── LoadingState.tsx
│   │   │   ├── ErrorState.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   ├── ConfirmDialog.tsx
│   │   │   ├── PageHeader.tsx
│   │   │   ├── StatCard.tsx
│   │   │   ├── StatusBadge.tsx
│   │   │   ├── PriorityBadge.tsx
│   │   │   ├── ProgressBar.tsx
│   │   │   ├── FileUpload.tsx
│   │   │   ├── UserAvatar.tsx
│   │   │   ├── GlobalSearch.tsx
│   │   │   ├── NotificationBell.tsx
│   │   │   └── PermissionGate.tsx
│   │   │
│   │   └── charts/              # Chart components
│   │       ├── BarChart.tsx
│   │       ├── LineChart.tsx
│   │       ├── PieChart.tsx
│   │       ├── ProgressChart.tsx
│   │       └── TrafficLight.tsx
│   │
│   ├── pages/                    # Page components
│   │   ├── auth/
│   │   │   ├── LoginPage.tsx
│   │   │   ├── ForgotPasswordPage.tsx
│   │   │   └── ResetPasswordPage.tsx
│   │   │
│   │   ├── dashboard/
│   │   │   ├── DashboardPage.tsx
│   │   │   ├── DashboardPimpinanPage.tsx
│   │   │   └── WidgetRapat.tsx
│   │   │
│   │   ├── rapat/
│   │   │   ├── RapatListPage.tsx
│   │   │   ├── RapatFormPage.tsx
│   │   │   ├── RapatDetailPage.tsx
│   │   │   └── RapatForm.tsx
│   │   │
│   │   ├── agenda/
│   │   │   ├── AgendaList.tsx
│   │   │   └── AgendaForm.tsx
│   │   │
│   │   ├── notulen/
│   │   │   └── NotulenPage.tsx
│   │   │
│   │   ├── tindak-lanjut/
│   │   │   ├── TindakLanjutListPage.tsx
│   │   │   ├── TindakLanjutDetailPage.tsx
│   │   │   ├── TindakLanjutForm.tsx
│   │   │   ├── TindakLanjutTimeline.tsx
│   │   │   ├── TindakLanjutKomentar.tsx
│   │   │   └── TindakLanjutUpload.tsx
│   │   │
│   │   ├── timeline/
│   │   │   └── TimelinePage.tsx
│   │   │
│   │   ├── kalender/
│   │   │   └── KalenderPage.tsx
│   │   │
│   │   ├── dokumen/
│   │   │   └── DokumenPage.tsx
│   │   │
│   │   ├── laporan/
│   │   │   └── LaporanPage.tsx
│   │   │
│   │   ├── master-data/
│   │   │   ├── UnitKerjaPage.tsx
│   │   │   ├── JabatanPage.tsx
│   │   │   ├── KategoriRapatPage.tsx
│   │   │   └── PrioritasStatusPage.tsx
│   │   │
│   │   ├── users/
│   │   │   ├── UserListPage.tsx
│   │   │   ├── UserFormPage.tsx
│   │   │   └── UserForm.tsx
│   │   │
│   │   ├── pengaturan/
│   │   │   ├── ProfilePage.tsx
│   │   │   ├── ChangePasswordPage.tsx
│   │   │   └── PengaturanPage.tsx
│   │   │
│   │   └── errors/
│   │       ├── NotFoundPage.tsx
│   │       ├── ForbiddenPage.tsx
│   │       └── ErrorPage.tsx
│   │
│   ├── router/                   # React Router
│   │   ├── index.tsx
│   │   ├── ProtectedRoute.tsx
│   │   └── RoleGuard.tsx
│   │
│   └── services/                 # API service layer
│       ├── supabase.ts           # Base Supabase client
│       ├── auth.ts               # Auth API
│       ├── rapat.ts              # Rapat CRUD API
│       ├── tindak-lanjut.ts      # Tindak Lanjut API
│       ├── user.ts               # User management API
│       ├── master-data.ts        # Master data API
│       ├── dashboard.ts          # Dashboard queries
│       ├── komentar.ts           # Komentar API
│       ├── notifikasi.ts         # Notifikasi API
│       ├── timeline.ts           # Timeline API
│       └── upload.ts             # File upload API
│
└── supabase/
    └── migrations/               # Database migrations
        └── 001_initial_schema.sql
```

### 8.2 Key Architectural Decisions

1. **Feature-based pages**: Setiap modul memiliki folder sendiri di `pages/`
2. **Service layer**: Semua komunikasi API melalui `services/`, bukan langsung dari komponen
3. **Custom hooks**: Semua TanStack Query hooks di `hooks/queries/`
4. **Zustand stores**: Global state yang ringan (auth, theme, sidebar)
5. **Shadcn UI**: Component library dengan kustomisasi penuh
6. **Clean Architecture**:
   - `pages/` → Presentasi (UI)
   - `hooks/` → State & Data fetching
   - `services/` → Data access (Supabase)
   - `types/` → Entity definitions
   - `lib/` → Utility functions
