let productName;
 // Automatically load stock data on DOMContentLoaded
  document.addEventListener('DOMContentLoaded', async function () {
       productName = getQueryParam("item"); // Ensure parameter name is "item"

      if (productName) {
          // Pre-fill the input field
          const productNameInput = document.getElementById("ItemName");
          if (productNameInput) {
              productNameInput.value = productName;
          }
  
          // Fetch and display stock data
          await stockData(productName);
      }
  });
  
  // Get query parameter from URL
  function getQueryParam(param) {
      const searchParams = new URLSearchParams(window.location.search);
      return searchParams.get(param);
  }
  
  // Fetch and show stock data
  async function stockData(productName) {
      try {
          const response = await fetch(`/inventory/specificStock/${encodeURIComponent(productName)}`);
          const result = await response.json();
  
          if (!result || !result.data) {
              console.error("No data received");
              return;
          }
          const stock = result.data;
          // Populate input field with stock data
          document.getElementById("productName").value = stock.productName || "";
          document.getElementById("totalPieceQuantity").value = stock.totalPieceQuantity || "";
          document.getElementById("reorderLevel").value = stock.reorderLevel || "";
          document.getElementById("costPrice").value = stock.costPrice || "";
          document.getElementById("sellingPrice").value = stock.sellingPrice || "";
      } catch (error) {
          console.error("Error Fetching Data", error);
      }
  }


//after update submit student data
function updateStock(productName) {
    const form = document.getElementById("updateStock");
    const url = `/inventory/updateStock/${productName}`;
  
    //gather the form data
    const formdata = new FormData(form);
    const formObject = Object.fromEntries(formdata.entries());
    // snd the put request with the form data
    fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(formObject)
    })
      .then(response => {
        if (response.ok) {
            Swal.fire('Success', 'updated!', 'success');
        } else {
          throw new Error("Failed to update data")
        }
      })
      .catch(error=>{
      console.error("Error :", error);
    });
  }

  // call submit student update form
document.getElementById("submitButton"). addEventListener("click", function(e) {
    e.preventDefault(); // Prevent the default form submission
    updateStock(productName);
    })


