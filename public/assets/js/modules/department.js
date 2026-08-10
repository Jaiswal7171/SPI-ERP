document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("addDepartmentForm");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();


    document.querySelectorAll(".error-text").forEach((el) => {
      el.innerText = "";
    });


    const formData = {
      department_no: document.getElementById("department_no").value,
      department_name: document.getElementById("department_name").value,
    };

    try {
      const response = await fetch("/departments/save-department", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();


      if (!response.ok || result.success === false) {

        // field validation errors
        if (result.errors && Array.isArray(result.errors)) {
          result.errors.forEach((err) => {
            const errorDiv = document.getElementById(`${err.field}_error`);
            if (errorDiv) {
              errorDiv.innerText = err.message;
            }
          });
        }

        if (result.message) {
          const generalError =
            document.getElementById("general_error") ||
            document.getElementById("department_name_error");

          if (generalError) {
            generalError.innerText = result.message;
          }
        }

        return;
      }


      alert(result.message || "Department created successfully");
      form.reset();

      document.querySelectorAll(".error-text").forEach((el) => {
        el.innerText = "";
      });

  
      const modalElement = document.querySelector("#addDepartmentModal");
      if (modalElement) {
        const modalInstance = bootstrap.Modal.getInstance(modalElement);
        if (modalInstance) modalInstance.hide();
      }

    } catch (error) {
      console.error("Client Error:", error);
      alert("Something went wrong");
    }
  });
});