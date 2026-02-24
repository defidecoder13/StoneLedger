# StoneLedger

StoneLedger is a comprehensive business management and ledger application designed specifically for production-oriented businesses (e.g., stone setting, jewelry, or small manufacturing). It streamlines operations by tracking daily labour, managing client orders, monitoring expenses and purchases, and maintaining employee and design records all within a centralized, intuitive interface.

## 🚀 Features

- **📊 Dashboard & Analytics**: Get a real-time overview of today's and monthly labour costs, production logs, live pending orders, and monthly expenses.
- **👥 Employee Management**: Maintain a directory of employees/artisans, including their job types, rate types (e.g., hourly, per piece, per stone), and contact details.
- **🎨 Design Catalog**: Keep a visual catalog of all product designs, which are seamlessly linked to orders and daily production logs.
- **⚒️ Daily Production Log**: Log daily work for each employee. Automatically calculate wages based on the employee's specific rate, the design worked on, pieces produced, or stones set.
- **📦 Order Management**: Create, manage, and track client orders from `Pending` to `Completed`. Generate and print professional invoices. Keep track of advances, GST, payment modes, and final totals.
- **🛒 Purchases & Expenses**: Log daily operational expenses and raw material purchases, keeping a close eye on vendors, GST, and payment statuses to ensure clear financial tracking.
- **🌓 Dark/Light Mode**: Fully responsive, modern UI with seamless theme-switching for an optimal user experience across devices.

## 🛠️ Tech Stack

- **Frontend Framework**: [Next.js 16 (App Router)](https://nextjs.org/)
- **UI Library**: [React 19](https://react.dev/), [Tailwind CSS v4](https://tailwindcss.com/)
- **Components**: [Shadcn UI](https://ui.shadcn.com/), [Radix UI](https://www.radix-ui.com/)
- **Icons & Styling**: [Lucide React](https://lucide.dev/), `clsx`, `tailwind-merge`
- **Backend & Database**: [Supabase](https://supabase.com/) (PostgreSQL)
- **Charts & Visualization**: [ApexCharts](https://apexcharts.com/)
- **Printing**: [React-to-print](https://www.npmjs.com/package/react-to-print) (for invoice generation)

## 💻 Getting Started

### Prerequisites

Make sure you have Node.js installed on your machine. You will also need a Supabase project set up with the corresponding tables (`employees`, `designs`, `daily_work`, `orders`, `purchases`, `expenses`).

### Installation

1. Clone the repository and install the dependencies:

```bash
npm install
# or
yarn install
# or
pnpm install
```

2. Create a `.env.local` file in the root of your project and add your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

3. Run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

4. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 📁 Project Structure

- `src/app/`: Contains all Next.js App Router pages including routes for Dashboard, Employees, Designs, Orders, Purchases, Expenses, and Daily Work.
- `src/components/`: Reusable UI components.
  - `ui/`: Base Shadcn UI components (Buttons, Inputs, Cards, Tables, etc.).
  - `providers/`: Context providers (e.g., `AppProvider` managing global state and Supabase data fetching).
- `src/lib/`: Utility functions (`utils.ts`) and Supabase client configuration (`supabase.ts`).
- `src/types/`: TypeScript interface definitions for database models and application state.

---
Built with ❤️ using Next.js and Supabase.
