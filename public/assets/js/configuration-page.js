document.addEventListener("DOMContentLoaded", () => {

    const rowsPerPage = 10;

    document.querySelectorAll(".table-wrapper").forEach(wrapper => {

        const searchInput = wrapper.querySelector(".table-search");
        const table = wrapper.querySelector(".table-data");
        const tbody = table.querySelector("tbody");
        const pagination = wrapper.querySelector(".table-pagination");

        const allRows = Array.from(tbody.querySelectorAll("tr"));

        let filteredRows = [...allRows];
        let currentPage = 1;

        function renderTable() {

            allRows.forEach(row => row.style.display = "none");

            const start = (currentPage - 1) * rowsPerPage;
            const end = start + rowsPerPage;

            filteredRows.slice(start, end).forEach(row => {
                row.style.display = "";
            });

            renderPagination();
        }
        function renderPagination() {

            pagination.innerHTML = "";

            const totalPages = Math.ceil(filteredRows.length / rowsPerPage);

            if (totalPages <= 1) return;

            // Previous
            const prev = document.createElement("button");
            prev.innerHTML = "&laquo;";
            prev.disabled = currentPage === 1;
            prev.onclick = () => {
                currentPage--;
                renderTable();
            };
            pagination.appendChild(prev);

            // Page Numbers
            for (let i = 1; i <= totalPages; i++) {

                const btn = document.createElement("button");
                btn.textContent = i;

                if (i === currentPage)
                    btn.classList.add("active");

                btn.onclick = () => {
                    currentPage = i;
                    renderTable();
                };

                pagination.appendChild(btn);
            }

            // Next
            const next = document.createElement("button");
            next.innerHTML = "&raquo;";
            next.disabled = currentPage === totalPages;
            next.onclick = () => {
                currentPage++;
                renderTable();
            };
            pagination.appendChild(next);
        }

        searchInput.addEventListener("input", () => {

            const keyword = searchInput.value.toLowerCase();

            filteredRows = allRows.filter(row =>
                row.innerText.toLowerCase().includes(keyword)
            );

            currentPage = 1;

            renderTable();
        });

        renderTable();

    });

});