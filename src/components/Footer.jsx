import React from "react";

export default function Footer() {
  return (
    <footer className="bg-white shadow p-4 text-center text-gray-600">
      &copy; {new Date().getFullYear()} Todos App. All rights reserved.
    </footer>
  );
}
