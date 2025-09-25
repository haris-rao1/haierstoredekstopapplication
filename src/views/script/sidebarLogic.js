document.addEventListener("DOMContentLoaded", function () {
  const sidebar = document.getElementById("sidebar");
  sidebar.classList.add("-translate-x-full");
  
  const openSidebarBtn = document.getElementById("openSidebar");
  const closeSidebarBtn = document.getElementById("closeSidebar");
  const expensesBtn = document.getElementById("expensesBtn");
  const expensesMenu = document.getElementById("expensesMenu");
  const arrow = document.getElementById("arrow");
  const links = document.querySelectorAll(".sidebar-link");

  // Sidebar open/close on mobile
  openSidebarBtn.addEventListener("click", () => {
    sidebar.classList.remove("-translate-x-full");
    sidebar.classList.add("overflow-y-auto");
    openSidebarBtn.classList.add("hidden");
  });

  closeSidebarBtn.addEventListener("click", () => {
    sidebar.classList.add("-translate-x-full");
    openSidebarBtn.classList.remove("hidden");
  });

  // Toggle Expenses dropdown
  expensesBtn.addEventListener("click", () => {
    expensesMenu.classList.toggle("hidden");
    arrow.textContent = expensesMenu.classList.contains("hidden") ? "▼" : "▲";
  });

  // Background colors
  const bgClasses = ["bg-gray-800", "bg-red-700", "bg-blue-700", "bg-green-700", "bg-amber-700", "bg-purple-700", "bg-yellow-600", "bg-teal-700", "bg-green-800"];

  // Get current page path
  const currentPath = window.location.pathname;

  links.forEach(link => {
    const linkHref = link.getAttribute("href");

    // Special highlight rules
    if (currentPath.startsWith("/stock") || currentPath.startsWith("/editStock")) {
      if (linkHref === "/stock") {
        sidebar.classList.remove(...bgClasses);
        sidebar.classList.add("bg-green-700");
        link.classList.add("font-bold", "bg-opacity-75");
      }
    } else if (currentPath.startsWith("/purchase") || currentPath.startsWith("/editPurchase")) {
      if (linkHref === "/purchase") {
        sidebar.classList.remove(...bgClasses);
        sidebar.classList.add("bg-blue-700");
        link.classList.add("font-bold", "bg-opacity-75");
      }
    } else if (currentPath.startsWith("/sales") || currentPath.startsWith("/editSales")) {
      if (linkHref === "/sales") {
        sidebar.classList.remove(...bgClasses);
        sidebar.classList.add("bg-red-700");
        link.classList.add("font-bold", "bg-opacity-75");
      }
    } else if (currentPath.startsWith(linkHref)) {
      sidebar.classList.remove(...bgClasses);
      sidebar.classList.add(link.dataset.color);
      link.classList.add("font-bold", "bg-opacity-75");
    }
  });
});