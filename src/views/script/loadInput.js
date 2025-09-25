
//input suggestion logic for product items..............................................


let allItems = []; // Stores the full list of items

window.onload = async function () {
  try {
      const response = await fetch("/inventory/productNames");
      const data = await response.json();

      if (!response.ok) {
          throw new Error(data.message || "Failed to load product list");
      }

      allItems = data.data.items; // Store items for local filtering
  } catch (error) {
      console.error("Error loading products:", error);
  }
};

// Function to filter suggestions locally
function filterSuggestions(event) {
  const query = event.target.value.trim().toLowerCase();
  const suggestionsList = document.getElementById("suggestionsList");

  // Clear previous suggestions
  suggestionsList.innerHTML = "";
  suggestionsList.classList.add("hidden");

  if (query.length === 0) return; // Don't show suggestions for empty input

  // Filter the locally stored list
  const filteredItems = allItems.filter(item =>
      item.toLowerCase().includes(query)
  );

  if (filteredItems.length > 0) {
      filteredItems.forEach(item => {
          const li = document.createElement("li");
          li.textContent = item;
          li.classList.add("px-4", "py-2", "cursor-pointer", "hover:bg-gray-200");

          // Click event to fill input field
          li.addEventListener("click", () => {
              document.getElementById("productName").value = item;
              suggestionsList.classList.add("hidden");
              // ✅ Only fetch stock if on the "sales" page
              if (window.location.pathname.includes("sales")) {
                fetchStockData();
            }

          });

          suggestionsList.appendChild(li);
      });

      suggestionsList.classList.remove("hidden");
  }
}

// Hide suggestions when clicking outside
document.addEventListener("click", (event) => {
  const suggestionsList = document.getElementById("suggestionsList");
  const inputBox = document.getElementById("productName");

  if (!suggestionsList.contains(event.target) && event.target !== inputBox) {
      suggestionsList.classList.add("hidden");
  }
});