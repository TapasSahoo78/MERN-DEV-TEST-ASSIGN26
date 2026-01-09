"use client"
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Header from '@/components/layout/Header';
import { Provider, useDispatch } from "react-redux";
import { store } from "@/lib/redux/store";

const inter = Inter({ subsets: ['latin'] });

// export const metadata: Metadata = {
//   title: 'DevBlog - Community for Developers',
//   description: 'A platform for developers to share knowledge, learn, and grow together.',
// };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Provider store={store}>
          <Header />
          {children}
        </Provider>
      </body>
    </html>

  );
}